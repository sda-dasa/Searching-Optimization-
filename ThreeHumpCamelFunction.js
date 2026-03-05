import * as THREE from 'three';

export default class ThreeHumpCamelFunction {

    static getSurfaceGeometry() {
        let range = 3;
        let segments = 100;
        const vertices = [];
        const indices = [];
        const normals = [];
        const colors = [];
        
        const step = (range * 2) / segments;
        
        for (let i = 0; i <= segments; i++) {
            const x = -range + i * step;
            for (let j = 0; j <= segments; j++) {
                const y = -range + j * step;
                const z = this.evaluate(x, y);
                
                vertices.push(y, z, x);
                
                normals.push(-10, -10, -10);
                
                const col = this.getColor(z);
                colors.push(((col >> 16) & 255)/255, ((col >> 8) & 255)/255, (col & 255)/255);
            }
        }
        
        
        for (let i = 0; i < segments; i++) {
            for (let j = 0; j < segments; j++) {
                const a = i * (segments + 1) + j;
                const b = i * (segments + 1) + j + 1;
                const c = (i + 1) * (segments + 1) + j;
                const d = (i + 1) * (segments + 1) + j + 1;
                
                indices.push(a, b, c);
                indices.push(b, d, c);
            }
        }
        
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setIndex(indices);
        
        return geometry;
    }

    static getColor(z, minZ = -5, maxZ = 70) {
        const t = (z - minZ) / (maxZ - minZ);
        const r = Math.floor(255 * t);
        const b = Math.floor(255 * (1 - t));
        return (r << 8) | (b << 0);
    }

    static evaluate(x, y) {
        return 2 * Math.pow(x, 2) - 1.05 * Math.pow(x, 4) + Math.pow(x, 6) / 6 + x * y + Math.pow(y, 2);
    }
}