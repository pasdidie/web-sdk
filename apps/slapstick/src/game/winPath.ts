/**
 * Payline geometry shared by WinLine (under the symbols) and WinLineOverlay
 * (above them): from the board's left edge to its right edge through each
 * winning cell, inner corners rounded so diagonals read as one path.
 * Board-container coordinates; reel symbols are padded with one hidden row
 * on top, so a client row r sits at (r - 0.5) * SYMBOL_SIZE.
 */
import type { Position } from './types';
import { REEL_PITCH, SYMBOL_SIZE } from './constants';
import { getSymbolX } from './utils';

export type Point = { x: number; y: number };
export type WinPath = {
	nodes: Point[];
	path: Point[];
	seg: number[];
	total: number;
	/** distance along the path where each node (winning cell) is reached */
	nodeAt: number[];
	pointAt: (d: number) => Point;
	tangentAt: (d: number) => Point;
};

const CORNER = SYMBOL_SIZE * 0.22;
const STEPS = 10;

export const cellPoint = (p: Position): Point => ({ x: getSymbolX(p.reel), y: (p.row - 0.5) * SYMBOL_SIZE });

export const buildWinPath = (positions: Position[]): WinPath | null => {
	if (!positions.length) return null;
	const nodes = [...positions].sort((a, b) => a.reel - b.reel).map(cellPoint);
	const corners: Point[] = [
		{ x: nodes[0].x - REEL_PITCH * 0.5, y: nodes[0].y },
		...nodes,
		{ x: nodes[nodes.length - 1].x + REEL_PITCH * 0.5, y: nodes[nodes.length - 1].y },
	];
	const path: Point[] = [corners[0]];
	for (let i = 1; i < corners.length - 1; i++) {
		const [a, b, c] = [corners[i - 1], corners[i], corners[i + 1]];
		const toward = (p: Point, q: Point, d: number) => {
			const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
			const k = Math.min(d, len / 2) / len;
			return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
		};
		const p0 = toward(b, a, CORNER);
		const p2 = toward(b, c, CORNER);
		for (let s = 0; s <= STEPS; s++) {
			const t = s / STEPS;
			const u = 1 - t;
			path.push({ x: u * u * p0.x + 2 * u * t * b.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * b.y + t * t * p2.y });
		}
	}
	path.push(corners[corners.length - 1]);
	const seg = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y));
	const total = seg.reduce((s, l) => s + l, 0);
	const locate = (d: number) => {
		let rest = Math.max(0, Math.min(total, d));
		for (let i = 0; i < seg.length; i++) {
			if (rest <= seg[i] || i === seg.length - 1) return { i, k: seg[i] ? Math.min(1, rest / seg[i]) : 0 };
			rest -= seg[i];
		}
		return { i: seg.length - 1, k: 1 };
	};
	const pointAt = (d: number): Point => {
		const { i, k } = locate(d);
		return { x: path[i].x + (path[i + 1].x - path[i].x) * k, y: path[i].y + (path[i + 1].y - path[i].y) * k };
	};
	const tangentAt = (d: number): Point => {
		const { i } = locate(d);
		const dx = path[i + 1].x - path[i].x;
		const dy = path[i + 1].y - path[i].y;
		const l = Math.hypot(dx, dy) || 1;
		return { x: dx / l, y: dy / l };
	};
	// nearest path distance to each node
	const nodeAt = nodes.map((n) => {
		let best = 0;
		let bestD = Infinity;
		let acc = 0;
		for (let i = 0; i < path.length; i++) {
			const d = Math.hypot(path[i].x - n.x, path[i].y - n.y);
			if (d < bestD) {
				bestD = d;
				best = acc;
			}
			if (i < seg.length) acc += seg[i];
		}
		return best;
	});
	return { nodes, path, seg, total, nodeAt, pointAt, tangentAt };
};
