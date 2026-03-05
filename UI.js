import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import SphereFunction from './SphereFunction.js';
import HimmelblauFunction from './HimmelblauFunction.js';
import EggholderFunction from './EggholderFunction.js';
import ThreeHumpCamelFunction from './ThreeHumpCamelFunction.js';
import GradientDescent from './GradientDescent.js';
import GeneticAlgorithm from './GeneticAlgorithm.js';
import MatyasFunction from './MatyasFunction.js';
import BukinaFunction from './BukinaFunction.js';

const scene = new THREE.Scene();

const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
directionalLight.position.set(1, 1, 1);
scene.add(directionalLight);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(10, 10, 10);
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
new OrbitControls(camera, renderer.domElement);




document.addEventListener('DOMContentLoaded', () => {
    const funcSelector = document.getElementById('funcSelector');
    const algoSelector = document.getElementById('algoSelector');
    const algo1Panel = document.getElementById('algo1Panel');
    const algo2Panel = document.getElementById('algo2Panel');
    const maxIter = document.getElementById('maxIter');
    const xMin = document.getElementById('xMin');
    const lrInput = document.getElementById('lrInput');
    const trajCountInput = document.getElementById('trajCountInput');

    const popSizeInput = document.getElementById('popSize');
    const pcInput = document.getElementById('pc');
    const pmInput = document.getElementById('pm');


    const functions = {
        '1': SphereFunction, '2': HimmelblauFunction,
        '3': EggholderFunction, '4': ThreeHumpCamelFunction, 
        '5': MatyasFunction, '6' : BukinaFunction
    };

    let funcClass = HimmelblauFunction;
    let funcMesh = null;
    let algorithm = new GradientDescent();
    let pointsMesh = null;
    let iterInterval = null;

    function createFuncMesh() {
        if (funcMesh) scene.remove(funcMesh);
        
        const geometry = funcClass.getSurfaceGeometry();
        const material = new THREE.MeshPhongMaterial({ 
            vertexColors: true,
            wireframe: false,
            side: THREE.DoubleSide,
            shininess: 30,
            metalness: 0.1,
            opacity: 0.2, 
            emissive: 0x000000,
            flatShading: false
        });
        
        funcMesh = new THREE.Mesh(geometry, material);
        scene.add(funcMesh);
    }

    function createPointsMesh(points) {
        if (pointsMesh) scene.remove(pointsMesh);
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        points.forEach(p => positions.push(p.y, p.z, p.x));
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        pointsMesh = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xff0000, size: 0.4 }));
        scene.add(pointsMesh);
    }

    function startAnimation() {
        if (iterInterval) clearInterval(iterInterval);
        
        createPointsMesh(algorithm.getPopulation());
        
        iterInterval = setInterval(() => {
            if (algorithm.getCurrentIteration() >= algorithm.getMaxIteration()) {
                clearInterval(iterInterval);
                return;
            }
            createPointsMesh(algorithm.nextIteration());
        }, 1000);
    }

    funcSelector.addEventListener('change', (e) => {
        
        funcClass = functions[e.target.value];
        
        createFuncMesh();
    });

    algoSelector.addEventListener('change', (e) => {
        if (iterInterval) clearInterval(iterInterval);

        let newAlgo;

        if (e.target.value === '1') {
            const lr = parseFloat(lrInput.value) || 0.01;
            const trajCount = parseInt(trajCountInput.value) || 10;
            newAlgo = new GradientDescent(funcClass,trajCount, lr);
        }else if (e.target.value === '2') {
            newAlgo = new GeneticAlgorithm(
                funcClass,
                parseInt(popSizeInput.value) || 50,
                parseFloat(pcInput.value) || 0.8,
                parseFloat(pmInput.value) || 0.01
            );
        }

        algorithm = newAlgo;

        algo1Panel.style.display = e.target.value === '1' ? 'block' : 'none';
        algo2Panel.style.display = e.target.value === '2' ? 'block' : 'none';
        startAnimation();
    });

    lrInput.addEventListener('input', () => {if (algorithm instanceof GradientDescent) startAnimation();});
    trajCountInput.addEventListener('input', () => {if (algorithm instanceof GradientDescent) startAnimation();});

    popSizeInput.addEventListener('change', () => { if (algorithm instanceof GeneticAlgorithm) startAnimation(); });
    pcInput.addEventListener('change', () => { if (algorithm instanceof GeneticAlgorithm) startAnimation(); });
    pmInput.addEventListener('change', () => { if (algorithm instanceof GeneticAlgorithm) startAnimation(); });

    scene.add(new THREE.AxesHelper(5));

    function animate() {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    }
    animate();

});