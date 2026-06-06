export interface Clock {
	now(): Date;
}

export function newClock(): Clock {
	return {
		now: () => new Date(),
	};
}

export function newFixedClock(now: Date): Clock {
	return {
		now: () => now,
	};
}
