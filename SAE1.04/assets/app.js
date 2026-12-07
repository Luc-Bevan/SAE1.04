import './stimulus_bootstrap.js';
import './styles/app.css';
import 'bootstrap';

import { tsParticles } from '@tsparticles/engine';
import { loadSnowPreset } from '@tsparticles/preset-snow';

let isInitialized = false;

const initSnow = async () => {
    const el = document.getElementById('tsparticles');
    if (!el) return;

    if (!isInitialized) {
        isInitialized = true;
        await loadSnowPreset(tsParticles);
    }

    const existing = tsParticles.items.find((c) => c.id?.description === 'tsparticles');
    if (existing) {
        existing.destroy();
    }

    await tsParticles.load({
        id: 'tsparticles',
        options: {
            preset: 'snow',
            background: {
                opacity: 0
            },
            particles: {
                size: {
                    value: { min: 0.4, max: 2 },
                },
                move: {
                    speed: 0.05,
                },
            },
        },
    });
};

document.addEventListener('turbo:load', initSnow);
if (!window.Turbo) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSnow);
    } else {
        initSnow();
    }
}
