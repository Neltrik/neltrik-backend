import type { PaginationResult } from "@/shared/pagination";

import type { Plan } from "../../../../../domain/entities";

export type ListPlansOutput = {
    plans: Plan[];
    meta: PaginationResult;
};
