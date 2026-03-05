import * as THREE from 'three';

export default class EggholderFunction {

    static getPoints(range = 200, steps = 300) {
        const points = [];
        const step = (range * 2) / steps;
        for (let i = 0; i <= steps; i++) {
            const x = -range + i * step;
            for (let j = 0; j <= steps; j++) {
                const y = -range + j * step;
                const z = -(y+47)*Math.sin(Math.sqrt(Math.abs(x/2 + y + 47))) - x*Math.sin(Math.sqrt(Math.abs(x - y - 47)));
                points.push({ z, y, x });
            }
        }
        return points;
    }


    static getSurfaceGeometry() {
        let range = 30;
        let segments = 30;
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


    static getColor(z, minZ = -35, maxZ = 20) {
       const t = (z - minZ) / (maxZ - minZ);
        const r = Math.floor(255 * t);
        const b = Math.floor(255 * (1 - t));
        return (r << 8) | (b << 0);
    }

    static evaluate(x, y) {
        return 0.3*(-(y+47)*Math.sin(Math.sqrt(Math.abs(x/2 + y + 47))) - x*Math.sin(Math.sqrt(Math.abs(x - y - 47))));
    }


}



