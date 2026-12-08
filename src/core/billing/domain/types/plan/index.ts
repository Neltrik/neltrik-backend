export const PLAN_CODE = {
    FREE: "free",
    PRO: "pro",
    ENTERPRISE: "enterprise",
} as const;
export type PlanCode = (typeof PLAN_CODE)[keyof typeof PLAN_CODE];

export type PlanProps = {
    id: string;
    code: PlanCode;
    name: string;
    storageBytes: number | null;
    maxUsers: number | null;
    emailsPerMonth: number | null;
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
};
