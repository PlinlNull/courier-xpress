export declare const CITY_CODES: Record<string, string>;
/**
 * Generate Branch ID: CE-[MÃ TP]-Q[QUẬN]-[TÊN]
 */
export declare const generateBranchId: (city: string, district: string, branchName: string) => string;
/**
 * Generate System Login ID (same as Branch ID for now)
 */
export declare const generateBranchLoginId: (city: string, district: string, branchName: string) => string;
export declare const generatePassword: () => string;
