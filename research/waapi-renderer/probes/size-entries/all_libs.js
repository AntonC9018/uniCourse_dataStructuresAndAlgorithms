import { animate as mAnimate } from 'motion';
import { animate as mMini } from 'motion/mini';
import { gsap } from 'gsap';
import { animate as a4, createTimeline as t4 } from 'animejs';
import { animate as a5 } from 'anime5';
import { getProject, types } from '@theatre/core';
window.L = { mAnimate, mMini, gsap, a4, t4, a5, getProject, types };
