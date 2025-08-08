import React, { useRef, useEffect, useState } from 'react';
import UI from './UI';
import { GameState, Controls } from '../types';
import { BIKE_SETTINGS, OBSTACLE_POSITIONS, TRACK_SEGMENTS } from '../constants';

// Declare types for CDN libraries
declare var THREE: any;
declare var CANNON: any;

const Game: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    speed: 0,
    lap: 0,
    time: 0,
    status: 'loading',
    message: 'Loading Assets...',
  });
  
  // Refs for state that doesn't trigger re-renders
  const controlsRef = useRef<Controls>({ forward: false, backward: false, left: false, right: false });
  const gameTimeRef = useRef({ startTime: 0, lapStartTime: 0 });
  const vehicleRef = useRef<any>(null);
  const chassisBodyRef = useRef<any>(null);

  useEffect(() => {
    if (!mountRef.current || typeof THREE === 'undefined' || typeof CANNON === 'undefined') {
        setGameState(prev => ({ ...prev, status: 'error', message: 'Failed to load libraries.' }));
        return;
    }

    const currentMount = mountRef.current;

    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 0, 500);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 10, -20);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    currentMount.appendChild(renderer.domElement);
    
    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(100, 100, 50);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    // --- PHYSICS WORLD ---
    const world = new CANNON.World();
    world.gravity.set(0, -9.82, 0);
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.solver.iterations = 10;
    
    // --- MATERIALS ---
    const groundMaterial = new CANNON.Material('groundMaterial');
    const wheelMaterial = new CANNON.Material('wheelMaterial');
    const wheelGroundContactMaterial = new CANNON.ContactMaterial(wheelMaterial, groundMaterial, {
        friction: 0.3,
        restitution: 0,
        contactEquationStiffness: 1000,
    });
    world.addContactMaterial(wheelGroundContactMaterial);

    // --- TRACK ---
    const trackGroup = new THREE.Group();
    TRACK_SEGMENTS.forEach(seg => {
        const shape = new THREE.Shape();
        shape.moveTo(-seg.width / 2, -seg.length / 2);
        shape.lineTo(seg.width / 2, -seg.length / 2);
        shape.lineTo(seg.width / 2, seg.length / 2);
        shape.lineTo(-seg.width / 2, seg.length / 2);
        shape.closePath();
        
        const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false });
        const material = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(seg.position.x, seg.position.y - 0.25, seg.position.z);
        mesh.quaternion.setFromEuler(seg.rotation.x, seg.rotation.y, seg.rotation.z);
        mesh.receiveShadow = true;
        trackGroup.add(mesh);
        
        const physicsBody = new CANNON.Body({
            mass: 0,
            material: groundMaterial,
            shape: new CANNON.Box(new CANNON.Vec3(seg.width / 2, 0.25, seg.length / 2)),
            position: new CANNON.Vec3(seg.position.x, seg.position.y - 0.25, seg.position.z),
            quaternion: mesh.quaternion
        });
        world.addBody(physicsBody);
    });
    scene.add(trackGroup);

    // Finish line
    const finishLineGeo = new THREE.PlaneGeometry(12, 2);
    const finishLineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    const finishLineMesh = new THREE.Mesh(finishLineGeo, finishLineMat);
    finishLineMesh.position.set(0, 0.1, -55);
    scene.add(finishLineMesh);
    
    // --- MOTORBIKE ---
    const chassisShape = new CANNON.Box(new CANNON.Vec3(0.5, 0.4, 1.2));
    const chassisBody = new CANNON.Body({ mass: BIKE_SETTINGS.chassisMass, material: wheelMaterial });
    chassisBody.addShape(chassisShape);
    chassisBody.position.set(0, 4, 0);
    chassisBodyRef.current = chassisBody;

    const vehicle = new CANNON.RaycastVehicle({
        chassisBody: chassisBody,
        indexRightAxis: 0, // x
        indexUpAxis: 1,    // y
        indexForwardAxis: 2, // z
    });
    vehicleRef.current = vehicle;

    BIKE_SETTINGS.wheelOptions.forEach(opt => vehicle.addWheel(opt));
    vehicle.addToWorld(world);

    const bikeModel = new THREE.Group();
    scene.add(bikeModel);
    
    const chassisGeo = new THREE.BoxGeometry(1, 0.8, 2.4);
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0xff0000, metalness: 0.5, roughness: 0.5 });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    chassisMesh.castShadow = true;
    bikeModel.add(chassisMesh);

    const wheelMeshes: THREE.Mesh[] = [];
    const wheelGeo = new THREE.CylinderGeometry(BIKE_SETTINGS.wheelRadius, BIKE_SETTINGS.wheelRadius, 0.4, 24);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.1, roughness: 0.8 });
    
    for (let i = 0; i < vehicle.wheelInfos.length; i++) {
        const wheelMesh = new THREE.Mesh(wheelGeo, wheelMat);
        wheelMesh.castShadow = true;
        wheelMesh.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
        wheelMeshes.push(wheelMesh);
        bikeModel.add(wheelMesh);
    }
    
    // --- OBSTACLES ---
    OBSTACLE_POSITIONS.forEach(pos => {
        const isCone = Math.random() > 0.5;
        const color = isCone ? 0xffa500 : 0x8B4513;
        const geo = isCone ? new THREE.ConeGeometry(0.5, 1.5, 16) : new THREE.CylinderGeometry(0.6, 0.6, 1.8, 16);
        const mat = new THREE.MeshStandardMaterial({ color });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        scene.add(mesh);
        
        const shape = isCone ? new CANNON.Cylinder(0.01, 0.5, 1.5, 16) : new CANNON.Cylinder(0.6, 0.6, 1.8, 16);
        const body = new CANNON.Body({ mass: 5, shape });
        body.position.set(pos.x, pos.y, pos.z);
        world.addBody(body);
        
        // Sync mesh to body in render loop
        world.addEventListener('postStep', () => {
            mesh.position.copy(body.position);
            mesh.quaternion.copy(body.quaternion);
        });
    });

    // --- CONTROLS ---
    const handleKeyDown = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        if (key === 'arrowup' || key === 'w') controlsRef.current.forward = true;
        if (key === 'arrowdown' || key === 's') controlsRef.current.backward = true;
        if (key === 'arrowleft' || key === 'a') controlsRef.current.left = true;
        if (key === 'arrowright' || key === 'd') controlsRef.current.right = true;
        if (key === 'r' && gameStateRef.current.status !== 'playing') resetGame();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        if (key === 'arrowup' || key === 'w') controlsRef.current.forward = false;
        if (key === 'arrowdown' || key === 's') controlsRef.current.backward = false;
        if (key === 'arrowleft' || key === 'a') controlsRef.current.left = false;
        if (key === 'arrowright' || key === 'd') controlsRef.current.right = false;
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // --- GAME LOGIC & LOOP ---
    const gameStateRef = useRef(gameState);
    useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

    const resetGame = () => {
        chassisBodyRef.current.position.set(0, 4, 0);
        chassisBodyRef.current.velocity.set(0, 0, 0);
        chassisBodyRef.current.angularVelocity.set(0, 0, 0);
        chassisBodyRef.current.quaternion.set(0,0,0,1);

        const now = performance.now();
        gameTimeRef.current = { startTime: now, lapStartTime: now };
        
        setGameState({
            speed: 0,
            lap: 0,
            time: 0,
            status: 'playing',
            message: '',
        });
    };
    
    resetGame();
    
    let lastTime = performance.now();
    let animationFrameId: number;

    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const now = performance.now();
        const dt = (now - lastTime) / 1000.0;
        lastTime = now;

        if (gameStateRef.current.status === 'playing') {
            world.step(1 / 60, dt, 3);
            
            // --- Update vehicle ---
            const { forward, backward, left, right } = controlsRef.current;
            const force = forward ? -BIKE_SETTINGS.maxForce : backward ? BIKE_SETTINGS.maxForce / 2 : 0;
            vehicle.applyEngineForce(force, 1); // Apply force to rear wheel (index 1)
            
            const steerValue = left ? BIKE_SETTINGS.steerValue : right ? -BIKE_SETTINGS.steerValue : 0;
            vehicle.setSteeringValue(steerValue, 0); // Steer front wheel (index 0)

            // Update bike model
            bikeModel.position.copy(chassisBody.position);
            bikeModel.quaternion.copy(chassisBody.quaternion);

            for(let i=0; i<vehicle.wheelInfos.length; i++) {
                vehicle.updateWheelTransform(i);
                const t = vehicle.wheelInfos[i].worldTransform;
                wheelMeshes[i].position.copy(t.position);
                wheelMeshes[i].quaternion.copy(t.quaternion);
            }
            
            // --- Update UI ---
            const velocity = chassisBody.velocity.length();
            const speedKmph = Math.floor(velocity * 3.6);
            
            setGameState(prev => ({
                ...prev,
                speed: speedKmph,
                time: (now - gameTimeRef.current.lapStartTime) / 1000
            }));
            
            // --- Lap detection ---
            const pos = chassisBody.position;
            if (pos.z < -55 && pos.z > -58 && Math.abs(pos.x) < 6 && velocity > 5) {
                if ((now - gameTimeRef.current.lapStartTime) > 10000) { // Debounce
                    gameTimeRef.current.lapStartTime = now;
                    setGameState(prev => ({ ...prev, lap: prev.lap + 1 }));
                }
            }

            // --- Game Over check ---
            if (pos.y < -10) {
                setGameState(prev => ({ ...prev, status: 'gameover', message: 'Fell off the track! Press R to restart.' }));
            }
        }

        // --- Camera follow ---
        const bikePosition = new THREE.Vector3().copy(chassisBody.position);
        const cameraOffset = new THREE.Vector3(0, 5, 10);
        
        // Apply bike's rotation to the offset
        cameraOffset.applyQuaternion(chassisBody.quaternion);
        
        const cameraTargetPosition = bikePosition.add(cameraOffset);
        camera.position.lerp(cameraTargetPosition, 0.1);
        camera.lookAt(chassisBody.position);

        renderer.render(scene, camera);
    };
    
    animate();

    // --- RESIZE ---
    const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    
    // --- CLEANUP ---
    return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        cancelAnimationFrame(animationFrameId);
        if(currentMount && renderer.domElement){
            currentMount.removeChild(renderer.domElement);
        }
        // Dispose Three.js objects
        scene.traverse(object => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
                 if (Array.isArray(object.material)) {
                    object.material.forEach(material => material.dispose());
                 } else {
                    object.material.dispose();
                 }
            }
        });
        renderer.dispose();
    };
  }, []); // Empty dependency array ensures this runs only once

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="absolute top-0 left-0 w-full h-full" />
      <UI 
        speed={gameState.speed}
        lap={gameState.lap}
        time={gameState.time}
        status={gameState.status}
        message={gameState.message}
      />
    </div>
  );
};

export default Game;