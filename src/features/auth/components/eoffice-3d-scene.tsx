"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function EOffice3DScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.2, 3.2, 5.2);
    camera.lookAt(0, 0.6, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(5, 8, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const accentLight = new THREE.PointLight(0x10b981, 1.2, 10);
    accentLight.position.set(-2, 2.5, 2);
    scene.add(accentLight);

    // Root Group (for mouse parallax rotation)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Office Floor Disc
    const floorGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.08, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.7,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    rootGroup.add(floor);

    // 2. Modern Desk
    const deskTopGeo = new THREE.BoxGeometry(2.6, 0.1, 1.3);
    const deskTopMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.1,
    });
    const deskTop = new THREE.Mesh(deskTopGeo, deskTopMat);
    deskTop.position.set(0, 0.9, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    rootGroup.add(deskTop);

    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.9, 16);
    const legMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.6,
      roughness: 0.3,
    });
    const legPositions: [number, number][] = [
      [-1.15, -0.52],
      [1.15, -0.52],
      [-1.15, 0.52],
      [1.15, 0.52],
    ];
    legPositions.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.45, lz);
      leg.castShadow = true;
      rootGroup.add(leg);
    });

    // 3. Laptop on Desk
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.03, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.25 }),
    );
    laptopBase.position.set(0, 0.965, 0.05);
    laptopBase.castShadow = true;
    rootGroup.add(laptopBase);

    const laptopScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.42, 0.025),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x10b981,
        emissiveIntensity: 0.35,
      }),
    );
    laptopScreen.position.set(0, 1.16, -0.15);
    laptopScreen.rotation.x = -0.22;
    laptopScreen.castShadow = true;
    rootGroup.add(laptopScreen);

    // 4. Office Chair
    const chairSeat = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.08, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
    );
    chairSeat.position.set(0, 0.58, 0.95);
    chairSeat.castShadow = true;
    rootGroup.add(chairSeat);

    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.65, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
    );
    chairBack.position.set(0, 0.92, 1.2);
    chairBack.castShadow = true;
    rootGroup.add(chairBack);

    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 16), legMat);
    chairStem.position.set(0, 0.28, 0.95);
    rootGroup.add(chairStem);

    // 5. Stylized 3D Employee Character sitting at Desk
    const characterGroup = new THREE.Group();
    characterGroup.position.set(0, 0.62, 0.92);
    rootGroup.add(characterGroup);

    // Torso (Suit / Shirt)
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.58, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 }),
    );
    torso.position.y = 0.32;
    torso.castShadow = true;
    characterGroup.add(torso);

    // Head
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.78;
    characterGroup.add(headGroup);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 }),
    );
    head.castShadow = true;
    headGroup.add(head);

    // Hair
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }),
    );
    hair.position.y = 0.03;
    hair.rotation.x = -0.15;
    headGroup.add(hair);

    // Left & Right Arms typing
    const armGeo = new THREE.CapsuleGeometry(0.065, 0.32, 8, 16);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45 });

    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.26, 0.36, -0.22);
    leftArm.rotation.x = Math.PI / 2.6;
    leftArm.rotation.z = -0.2;
    leftArm.castShadow = true;
    characterGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.26, 0.36, -0.22);
    rightArm.rotation.x = Math.PI / 2.6;
    rightArm.rotation.z = 0.2;
    rightArm.castShadow = true;
    characterGroup.add(rightArm);

    // 6. Floating 3D Document Cards around the desk
    const floatingDocs: THREE.Mesh[] = [];
    const docColors = [0x10b981, 0x8b5cf6, 0x3b82f6];
    const docPositions: [number, number, number][] = [
      [-1.55, 1.65, -0.3],
      [1.55, 1.8, 0.2],
      [1.25, 1.35, -0.8],
    ];

    docPositions.forEach(([dx, dy, dz], idx) => {
      const doc = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.58, 0.03),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: docColors[idx],
          emissiveIntensity: 0.12,
          roughness: 0.3,
        }),
      );
      doc.position.set(dx, dy, dz);
      doc.castShadow = true;
      rootGroup.add(doc);
      floatingDocs.push(doc);
    });

    // Mouse Parallax State
    let targetRotY = -0.25;
    let targetRotX = 0.05;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = nx * 0.45 - 0.15;
      targetRotX = ny * 0.15 + 0.05;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // Animation Loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth camera/scene parallax
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.05;

      // Subtle character typing & breathing
      headGroup.rotation.x = Math.sin(t * 2.2) * 0.05 + 0.12;
      headGroup.rotation.y = Math.sin(t * 1.1) * 0.08;
      leftArm.position.y = 0.36 + Math.sin(t * 9) * 0.015;
      rightArm.position.y = 0.36 + Math.cos(t * 9) * 0.015;

      // Floating 3D documents
      floatingDocs.forEach((doc, idx) => {
        doc.position.y += Math.sin(t * 1.8 + idx * 1.5) * 0.0025;
        doc.rotation.y = Math.sin(t * 0.8 + idx) * 0.25;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-[380px] w-full cursor-grab active:cursor-grabbing xl:h-[430px]"
      title="Di chuột để xoay mô hình Văn phòng 3D"
    />
  );
}
