import type { User as UserType } from "../types";
import type { View } from "../App";
export default function ShipmentsBooked({ user, setView }: {
    user: UserType;
    setView?: (view: View) => void;
}): import("react/jsx-runtime").JSX.Element;
