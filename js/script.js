const ham = document.querySelector(".check");
const navbar = document.querySelector(".navbar");
const navButtons = Array.from(document.querySelectorAll(".navbar [data-index]"));
const content = document.querySelector(".content");
const contentContainer = document.querySelector(".content_container");
const arrows = Array.from(document.querySelectorAll(".arrow"));
const pages = Array.from(document.querySelectorAll(".page"));
const jumpButtons = Array.from(document.querySelectorAll("[data-jump]"));
const cursor = document.querySelector(".cursor");
const cursorFollower = document.querySelector(".cursor_folower");
const leftArrowIcon = document.querySelector(".arrow.left .arrow_icon");
const heroVisual = document.querySelector(".hero_visual");
const heroVisualCopy = document.querySelector(".hero_visual .visual_copy");
const heroModelStage = document.getElementById("hero-model");
const resumeTrigger = document.querySelector('[data-action="resume"]');
const resumeModal = document.getElementById("resume-modal");
const resumeCloseButtons = Array.from(document.querySelectorAll('[data-close="resume"]'));

let activeIndex = 0;
let statusIndex = 0;
let modelCleanup = null;
let dragStartX = 0;
let dragActive = false;
let arrowBaselineTop = 0;

function isMobileLayout() {
    return window.innerWidth <= 900;
}

function updateNavState(index) {
    navButtons.forEach((button, buttonIndex) => {
        button.classList.toggle("is_active", buttonIndex === index);
    });
}

function renderCarousel(index) {
    activeIndex = (index + pages.length) % pages.length;

    pages.forEach((page, pageIndex) => {
        let state = "inactive";

        if (pageIndex === activeIndex) {
            state = "active";
        } else if (pageIndex === (activeIndex + 1) % pages.length) {
            state = "after_active";
        } else if (pageIndex === (activeIndex + pages.length - 1) % pages.length) {
            state = "before_active";
        }

        page.setAttribute("data-value", state);
    });

    updateNavState(activeIndex);
}

function arrowToggle(shouldShrink) {
    arrows.forEach((arrow) => {
        arrow.classList.toggle("arrow_hide", shouldShrink);
    });
}

function setHamburgerPreview() {
    if (!ham.checked || isMobileLayout()) {
        pages.forEach((page) => {
            page.classList.remove("ham_show", "page_hovonnav");
        });
        return;
    }

    pages.forEach((page, index) => {
        page.classList.add("ham_show");
        page.classList.toggle("page_hovonnav", index === activeIndex);
    });
}

function closeMenu() {
    ham.checked = false;
    pages.forEach((page) => page.classList.remove("ham_show", "page_hovonnav"));
}

function openResumeModal() {
    if (!resumeModal) {
        return;
    }

    resumeModal.classList.add("is_open");
    resumeModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeMenu();
}

function closeResumeModal() {
    if (!resumeModal) {
        return;
    }

    resumeModal.classList.remove("is_open");
    resumeModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function initHeroTilt() {
    if (!heroVisual || isMobileLayout()) {
        return;
    }

    const resetTilt = () => {
        heroVisual.style.transform = "perspective(1400px) rotateX(0deg) rotateY(0deg)";
        heroVisual.style.boxShadow = "0 20px 45px rgba(0, 0, 0, 0.24), 0 6px 16px rgba(102, 227, 255, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.12)";
        if (heroVisualCopy) {
            heroVisualCopy.style.transform = "translateZ(44px)";
        }
        if (heroModelStage) {
            heroModelStage.style.transform = "translateZ(70px)";
        }
    };

    const applyTilt = (clientX, clientY) => {
        const x = clientX / window.innerWidth;
        const y = clientY / window.innerHeight;
        const rotateY = (x - 0.5) * 10;
        const rotateX = (0.5 - y) * 8;
        heroVisual.style.transform = `perspective(1400px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        heroVisual.style.boxShadow = `${-rotateY * 1.2}px ${18 + rotateX * 1.1}px 42px rgba(0, 0, 0, 0.22), ${rotateY * 0.5}px ${6 + rotateX * 0.5}px 18px rgba(102, 227, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.12)`;

        if (heroVisualCopy) {
            heroVisualCopy.style.transform = `translateZ(32px) translateX(${(x - 0.5) * 10}px) translateY(${(y - 0.5) * 8}px)`;
        }

        if (heroModelStage) {
            heroModelStage.style.transform = `translateZ(52px) translateX(${(x - 0.5) * 14}px) translateY(${(y - 0.5) * 10}px)`;
        }
    };

    document.addEventListener("pointermove", (event) => {
        if (isMobileLayout()) {
            resetTilt();
            return;
        }

        applyTilt(event.clientX, event.clientY);
    });

    document.addEventListener("pointerleave", resetTilt);
    window.addEventListener("resize", () => {
        if (isMobileLayout()) {
            resetTilt();
        }
    });
}

function moveCarousel(step) {
    renderCarousel(activeIndex + step);
    closeMenu();
}

function flashArrow(button) {
    button.classList.add("arrow_hide");
    window.setTimeout(() => button.classList.remove("arrow_hide"), 220);
}

arrows.forEach((arrow) => {
    arrow.addEventListener("click", () => {
        flashArrow(arrow);
        moveCarousel(arrow.classList.contains("right") ? 1 : -1);
    });
});

navButtons.forEach((button) => {
    button.addEventListener("mouseenter", () => {
        if (!ham.checked || isMobileLayout()) {
            return;
        }

        const index = Number(button.dataset.index);
        pages.forEach((page, pageIndex) => {
            page.classList.toggle("page_hovonnav", pageIndex === index);
        });
    });

    button.addEventListener("click", () => {
        const index = Number(button.dataset.index);
        renderCarousel(index);
        closeMenu();
    });
});

if (resumeTrigger) {
    resumeTrigger.addEventListener("click", () => {
        openResumeModal();
    });
}

resumeCloseButtons.forEach((button) => {
    button.addEventListener("click", () => {
        closeResumeModal();
    });
});

jumpButtons.forEach((button) => {
    button.addEventListener("click", () => {
        renderCarousel(Number(button.dataset.jump));
    });
});

ham.addEventListener("change", () => {
    setHamburgerPreview();
    arrowToggle(ham.checked && !isMobileLayout());
});

navbar.addEventListener("mouseleave", () => {
    setHamburgerPreview();
});

contentContainer.addEventListener("click", (event) => {
    if (event.target.closest(".arrow") || event.target.closest(".navbar") || event.target.closest(".hamburger")) {
        return;
    }

    if (ham.checked) {
        closeMenu();
        arrowToggle(false);
    }
});

function updateArrowBaseline() {
    arrowBaselineTop = leftArrowIcon ? leftArrowIcon.getBoundingClientRect().top : 0;
}

function updateCursor(event) {
    if (!cursor || !cursorFollower || isMobileLayout()) {
        return;
    }

    cursor.style.opacity = "1";
    cursorFollower.style.opacity = "1";
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursorFollower.style.left = `${event.clientX}px`;
    cursorFollower.style.top = `${event.clientY}px`;

    arrows.forEach((arrow) => {
        if (Math.abs(event.clientY - arrowBaselineTop) < 100 && arrow.matches(":hover")) {
            if (arrow.classList.contains("left")) {
                arrow.style.transform = `translateY(${event.clientY - arrowBaselineTop}px)`;
            } else {
                arrow.style.transform = `rotate(180deg) translateY(${arrowBaselineTop - event.clientY}px)`;
            }
        } else {
            arrow.style.transform = "";
        }
    });
}

document.addEventListener("mousemove", (event) => {
    if (content.matches(":hover") && !ham.checked && !isMobileLayout()) {
        arrowToggle(true);
        content.classList.add("content_hover");
    } else if (!ham.checked) {
        arrowToggle(false);
        content.classList.remove("content_hover");
    } else {
        arrowToggle(true);
        content.classList.remove("content_hover");
    }

    updateCursor(event);
    setHamburgerPreview();
});

window.addEventListener("pointerdown", () => {
    if (cursor) {
        cursor.style.transform = "translate(-50%, -50%) scale(1.6)";
    }
    if (cursorFollower) {
        cursorFollower.style.transform = "translate(-50%, -50%) scale(0.82)";
    }
});

window.addEventListener("pointerup", () => {
    if (cursor) {
        cursor.style.transform = "translate(-50%, -50%) scale(1)";
    }
    if (cursorFollower) {
        cursorFollower.style.transform = "translate(-50%, -50%) scale(1)";
    }
});

content.addEventListener("pointerdown", (event) => {
    if (isMobileLayout() || event.target.closest("a, button, input, textarea")) {
        return;
    }

    dragStartX = event.clientX;
    dragActive = true;
    content.setPointerCapture?.(event.pointerId);
});

content.addEventListener("pointermove", (event) => {
    if (!dragActive || isMobileLayout()) {
        return;
    }

    event.preventDefault();
    const distance = event.clientX - dragStartX;
    const width = pages[0]?.offsetWidth || 1;

    if (Math.abs(distance) >= 0.24 * width) {
        moveCarousel(distance < 0 ? 1 : -1);
        dragActive = false;
    }
});

function endDrag() {
    dragActive = false;
}

content.addEventListener("pointerup", endDrag);
content.addEventListener("pointerleave", endDrag);
content.addEventListener("pointercancel", endDrag);

document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTypingTarget = target instanceof HTMLElement && (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
    );

    if (isTypingTarget) {
        return;
    }

    if (event.key === "ArrowRight") {
        moveCarousel(1);
    }

    if (event.key === "ArrowLeft") {
        moveCarousel(-1);
    }

    if (event.key === "Escape") {
        closeResumeModal();
        closeMenu();
        arrowToggle(false);
    }
});

window.addEventListener("resize", () => {
    updateArrowBaseline();
    if (isMobileLayout()) {
        closeMenu();
        arrowToggle(false);
    } else {
        setHamburgerPreview();
    }
});

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
        if (cursor) {
            cursor.style.opacity = "0";
        }
        if (cursorFollower) {
            cursorFollower.style.opacity = "0";
        }
    }
});

function rotateStatusText() {
    const statusItems = Array.from(document.querySelectorAll(".status_tt"));
    const statusText = document.querySelector(".status_text");
    if (!statusItems.length) {
        return;
    }

    statusItems.forEach((item) => item.classList.remove("status_show"));
    const activeItem = statusItems[statusIndex % statusItems.length];
    activeItem.classList.add("status_show");
    const letters = activeItem.textContent.trim().length;

    if (statusText) {
        statusText.style.width = `${letters}ch`;
        statusText.animate(
            [
                { width: "0ch" },
                { width: `${letters}ch`, offset: 0.55 },
                { width: `${letters}ch`, offset: 0.82 },
                { width: "0ch" }
            ],
            {
                duration: 2200,
                iterations: 1,
                easing: `steps(${Math.max(letters, 1)})`,
                fill: "forwards"
            }
        );
    }

    statusIndex = (statusIndex + 1) % statusItems.length;
}

function initThreeScene() {
    const stage = document.getElementById("hero-model");
    if (!stage || typeof window.THREE === "undefined") {
        return;
    }

    const THREE = window.THREE;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 1.8, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    stage.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);
    stage.style.cursor = "grab";

    const meshResources = [];
    const addMesh = (geometry, material, parent = group) => {
        const mesh = new THREE.Mesh(geometry, material);
        parent.add(mesh);
        meshResources.push({ geometry, material });
        return mesh;
    };

    const bodyMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x121a2b,
        roughness: 0.34,
        metalness: 0.78,
        clearcoat: 0.9,
        clearcoatRoughness: 0.2
    });

    const accentMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x66e3ff,
        emissive: 0x16374b,
        roughness: 0.18,
        metalness: 0.45,
        clearcoat: 1
    });

    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x9f7aea,
        transparent: true,
        opacity: 0.82
    });

    const laptop = new THREE.Group();
    group.add(laptop);

    const base = addMesh(new THREE.BoxGeometry(3.7, 0.22, 2.45), bodyMaterial, laptop);
    base.position.y = -0.95;

    const keyboardInset = addMesh(new THREE.BoxGeometry(3.25, 0.03, 1.95), new THREE.MeshStandardMaterial({
        color: 0x0a1020,
        roughness: 0.85,
        metalness: 0.15
    }), laptop);
    keyboardInset.position.set(0, -0.83, 0.05);

    const screenFrame = addMesh(new THREE.BoxGeometry(3.45, 2.18, 0.15), bodyMaterial, laptop);
    screenFrame.position.set(0, 0.35, -0.98);
    screenFrame.rotation.x = -0.28;

    const screenGlow = addMesh(new THREE.BoxGeometry(3.05, 1.78, 0.03), accentMaterial, laptop);
    screenGlow.position.set(0, 0.4, -0.9);
    screenGlow.rotation.x = -0.28;

    const codeBars = new THREE.Group();
    laptop.add(codeBars);
    codeBars.position.set(-0.78, 0.43, -0.86);
    codeBars.rotation.x = -0.28;

    for (let index = 0; index < 5; index += 1) {
        const line = addMesh(
            new THREE.BoxGeometry(1.1 + (index % 2) * 0.42, 0.08, 0.02),
            new THREE.MeshBasicMaterial({
                color: index % 2 === 0 ? 0xf6c35b : 0xffffff,
                transparent: true,
                opacity: 0.82
            }),
            codeBars
        );
        line.position.set((line.geometry.parameters.width / 2) - 0.1, 0.52 - index * 0.28, 0.02);
    }

    const hinge = addMesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 24), bodyMaterial, laptop);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, -0.78, -1.02);

    const orbit = addMesh(new THREE.TorusGeometry(2.8, 0.05, 20, 140), glowMaterial, group);
    orbit.rotation.x = Math.PI / 2.35;
    orbit.position.y = 0.42;

    const outerOrbit = addMesh(
        new THREE.TorusGeometry(2.25, 0.04, 20, 120),
        new THREE.MeshBasicMaterial({ color: 0xf6c35b, transparent: true, opacity: 0.68 }),
        group
    );
    outerOrbit.rotation.y = Math.PI / 2.45;
    outerOrbit.position.y = 0.42;

    const floatingCard = addMesh(
        new THREE.BoxGeometry(1.1, 0.68, 0.06),
        new THREE.MeshPhysicalMaterial({
            color: 0x1c2740,
            emissive: 0x11192b,
            roughness: 0.24,
            metalness: 0.55,
            clearcoat: 1
        }),
        group
    );
    floatingCard.position.set(2.1, 1.05, 0.4);
    floatingCard.rotation.set(-0.3, -0.45, 0.18);
    group.position.y = 0.62;

    const glassBox = addMesh(
        new THREE.BoxGeometry(4.9, 3.75, 4.2),
        new THREE.MeshPhysicalMaterial({
            color: 0xe6f6ff,
            transmission: 1,
            transparent: true,
            opacity: 0.16,
            thickness: 1.1,
            ior: 1.14,
            roughness: 0.03,
            metalness: 0,
            clearcoat: 1,
            clearcoatRoughness: 0.03,
            reflectivity: 0.9,
            attenuationColor: new THREE.Color(0x8fdcff),
            attenuationDistance: 1.4,
            side: THREE.DoubleSide
        }),
        group
    );
    glassBox.position.set(0, 0.58, 0);

    const innerGlass = addMesh(
        new THREE.BoxGeometry(4.58, 3.43, 3.88),
        new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transmission: 1,
            transparent: true,
            opacity: 0.05,
            thickness: 0.6,
            ior: 1.08,
            roughness: 0,
            metalness: 0,
            clearcoat: 1,
            clearcoatRoughness: 0,
            side: THREE.BackSide
        }),
        group
    );
    innerGlass.position.copy(glassBox.position);

    const edgeLines = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(4.92, 3.77, 4.22)),
        new THREE.LineBasicMaterial({
            color: 0xf3fbff,
            transparent: true,
            opacity: 0.38
        })
    );
    edgeLines.position.copy(glassBox.position);
    group.add(edgeLines);

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x66e3ff, 18, 40);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0x9f7aea, 10, 40);
    fillLight.position.set(-5, -2, 2);
    scene.add(fillLight);

    const topLight = new THREE.PointLight(0xffffff, 6, 50);
    topLight.position.set(0, 4.5, 5.5);
    scene.add(topLight);

    const pointer = { x: 0, y: 0 };
    const targetRotation = { x: 0, y: 0 };
    let pulse = 0;

    const resize = () => {
        const { clientWidth, clientHeight } = stage;
        if (!clientWidth || !clientHeight) {
            return;
        }

        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(clientWidth, clientHeight, false);
    };

    resize();
    window.addEventListener("resize", resize);

    stage.addEventListener("pointermove", (event) => {
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        pointer.x = (x - 0.5) * 2;
        pointer.y = (y - 0.5) * 2;
        targetRotation.y = pointer.x * 0.75;
        targetRotation.x = pointer.y * 0.35;
    });

    stage.addEventListener("pointerenter", () => {
        stage.style.cursor = "grab";
    });

    stage.addEventListener("pointerleave", () => {
        stage.style.cursor = "grab";
        targetRotation.x = 0;
        targetRotation.y = 0;
    });

    stage.addEventListener("pointerdown", () => {
        stage.style.cursor = "grabbing";
    });

    stage.addEventListener("pointerup", () => {
        stage.style.cursor = "grab";
    });

    stage.addEventListener("click", () => {
        pulse = 1;
    });

    let frameId = null;
    const clock = new THREE.Clock();

    const animate = () => {
        const elapsed = clock.getElapsedTime();
        group.rotation.y += ((elapsed * 0.38 + targetRotation.y) - group.rotation.y) * 0.08;
        group.rotation.x += ((Math.sin(elapsed * 0.7) * 0.16 + targetRotation.x) - group.rotation.x) * 0.08;
        orbit.rotation.z = elapsed * 0.45;
        outerOrbit.rotation.x = elapsed * 0.35;
        group.position.y = 0.62 + Math.sin(elapsed * 1.2) * 0.18;
        laptop.rotation.y = Math.sin(elapsed * 0.6) * 0.16;
        laptop.rotation.z = Math.sin(elapsed * 0.8) * 0.04;
        floatingCard.position.y = 1.05 + Math.sin(elapsed * 1.5) * 0.18;
        floatingCard.rotation.y += 0.01;
        glassBox.rotation.y = Math.sin(elapsed * 0.32) * 0.035;
        glassBox.rotation.x = Math.cos(elapsed * 0.24) * 0.02;
        innerGlass.rotation.copy(glassBox.rotation);
        edgeLines.rotation.copy(glassBox.rotation);
        pulse += (0 - pulse) * 0.08;
        const scaleBoost = 1 + pulse * 0.12;
        group.scale.setScalar(scaleBoost);
        renderer.render(scene, camera);
        frameId = window.requestAnimationFrame(animate);
    };

    animate();

    modelCleanup = () => {
        window.cancelAnimationFrame(frameId);
        window.removeEventListener("resize", resize);
        meshResources.forEach((resource) => {
            resource.geometry.dispose();
            resource.material.dispose();
        });
        edgeLines.geometry.dispose();
        edgeLines.material.dispose();
        renderer.dispose();
    };
}

renderCarousel(0);
updateArrowBaseline();
rotateStatusText();
window.setInterval(rotateStatusText, 2200);
initHeroTilt();
initThreeScene();

window.addEventListener("beforeunload", () => {
    if (typeof modelCleanup === "function") {
        modelCleanup();
    }
});
