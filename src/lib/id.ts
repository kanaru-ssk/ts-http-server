export interface IDGenerator {
	newID(): string;
}

export const newSecureGenerator = (): IDGenerator => {
	return {
		newID: () => crypto.randomUUID(),
	};
};
