import React from "react";
import { User as UserType } from "../types";
export type ShipmentPhase = "PICKUP" | "IN_TRANSIT" | "DELIVERED" | "RETURN" | "ISSUE";
interface Props {
    user: UserType;
    phase: ShipmentPhase;
    title: string;
}
export declare const ShipmentListPhasePage: React.FC<Props>;
export {};
