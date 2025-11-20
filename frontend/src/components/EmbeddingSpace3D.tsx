"use client";

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

interface TokenPoint {
    token: string;
    x: number;
    y: number;
    z: number;
}

interface EmbeddingSpace3DProps {
    data: TokenPoint[];
}

function TokenSphere({ position, label }: { position: [number, number, number], label: string }) {
    const meshRef = useRef<THREE.Mesh>(null);

    return (
        <group position={position}>
            <mesh ref={meshRef}>
                <sphereGeometry args={[0.05, 12, 12]} />
                <meshStandardMaterial color="#f97316" />
            </mesh>
            <Text
                position={[0, 0.08, 0]}
                fontSize={0.06}
                color="#6b7280"
                anchorX="center"
                anchorY="middle"
            >
                {label}
            </Text>
        </group>
    );
}

export default function EmbeddingSpace3D({ data }: EmbeddingSpace3DProps) {
    if (!data || data.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                Waiting for training data...
            </div>
        );
    }

    return (
        <Canvas camera={{ position: [3, 3, 3], fov: 50 }}>
            <color attach="background" args={['#ffffff']} />
            <ambientLight intensity={0.6} />
            <pointLight position={[10, 10, 10]} intensity={0.8} />
            <pointLight position={[-10, -10, -10]} intensity={0.4} />

            {data.map((point) => (
                <TokenSphere
                    key={point.token}
                    position={[point.x, point.y, point.z]}
                    label={point.token}
                />
            ))}

            {/* Axes helpers */}
            <axesHelper args={[2]} />

            <OrbitControls
                enableDamping
                dampingFactor={0.05}
                rotateSpeed={0.5}
            />
        </Canvas>
    );
}
