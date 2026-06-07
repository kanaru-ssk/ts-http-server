export interface IDGenerator {
	newID(): string;
}

export const newIdGenerator = (): IDGenerator => {
	return {
		newID: () => crypto.randomUUID(),
	};
};
