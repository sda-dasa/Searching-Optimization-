import * as THREE from 'three';

export default class BealeFunction {
    static getPoints(range = 5, steps = 200) {
        const points = [];
        const step = (range * 2) / steps;
        for (let i = 0; i <= steps; i++) {
            const x = -range + i * step;
            for (let j = 0; j <= steps; j++) {
                const y = -range + j * step;
                const z = (1.5 - x + x*y)**2 + (2.25 - x + x*y**2)**2 + (2.625 - x + x*y**3)**2;
                points.push({ z, y, x });
            }
        }
        return points;
    }


    static getSurfaceGeometry(range = 5, segments = 50) {
        const vertices = [];
        const indices = [];
        const normals = [];
        const colors = [];
        
        const step = (range * 2) / segments;
        
        // Создаем вершины
        for (let i = 0; i <= segments; i++) {
            const x = -range + i * step;
            for (let j = 0; j <= segments; j++) {
                const y = -range + j * step;
                const z = this.evaluate(x, y);
                
                vertices.push(z, y, x); // Меняем порядок для правильной ориентации
                
                // Вычисляем нормаль (приближенно через градиент)
                const dzdx = 4*x*(x*x + y - 11) + 2*(x + y*y - 7);
                const dzdy = 2*(x*x + y - 11) + 4*y*(x + y*y - 7);
                
                const nx = -dzdx;
                const ny = 1;
                const nz = -dzdy;
                const len = Math.sqrt(nx*nx + ny*ny + nz*nz);
                
                normals.push(nx/len, ny/len, nz/len);
                
                // Цвет на основе z
                const col = this.getColor(z);
                colors.push(((col >> 16) & 255)/255, ((col >> 8) & 255)/255, (col & 255)/255);
            }
        }
        
        // Создаем индексы для треугольников
        for (let i = 0; i < segments; i++) {
            for (let j = 0; j < segments; j++) {
                const a = i * (segments + 1) + j;
                const b = i * (segments + 1) + j + 1;
                const c = (i + 1) * (segments + 1) + j;
                const d = (i + 1) * (segments + 1) + j + 1;
                
                // Два треугольника на ячейку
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

    static getColor(z, minZ = 0, maxZ = 10) {
        const t = (z - minZ) / (maxZ - minZ);
        const r = Math.floor(255 * t);
        const b = Math.floor(255 * (1 - t));
        return (r << 16) | (b << 0);
    }

    static evaluate(x, y) {
        return (1.5 - x + x*y)**2 + (2.25 - x + x*y**2)**2 + (2.625 - x + x*y**3)**2;
    }
}