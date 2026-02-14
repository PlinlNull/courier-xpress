export var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["AGENT"] = "AGENT";
    UserRole["CUSTOMER"] = "CUSTOMER";
})(UserRole || (UserRole = {}));
export var CourierStatus;
(function (CourierStatus) {
    // A. Khởi tạo & chuẩn bị pickup
    CourierStatus["BOOKED"] = "BOOKED";
    CourierStatus["PRICE_ESTIMATED"] = "PRICE_ESTIMATED";
    CourierStatus["BRANCH_ASSIGNED"] = "BRANCH_ASSIGNED";
    CourierStatus["PICKUP_SCHEDULED"] = "PICKUP_SCHEDULED";
    CourierStatus["PICKUP_RESCHEDULED"] = "PICKUP_RESCHEDULED";
    // B. Pickup (lấy hàng)
    CourierStatus["ON_THE_WAY_PICKUP"] = "ON_THE_WAY_PICKUP";
    CourierStatus["VERIFIED_ITEM"] = "VERIFIED_ITEM";
    CourierStatus["ADJUST_ITEM"] = "ADJUST_ITEM";
    CourierStatus["CONFIRMED_PRICE"] = "CONFIRMED_PRICE";
    CourierStatus["ADJUSTED_PRICE"] = "ADJUSTED_PRICE";
    CourierStatus["PENDING_PAYMENT"] = "PENDING_PAYMENT";
    CourierStatus["CONFIRM_PAYMENT"] = "CONFIRM_PAYMENT";
    CourierStatus["PICKUP_COMPLETED"] = "PICKUP_COMPLETED";
    CourierStatus["PICKUP_COMPLETE"] = "PICKUP_COMPLETE";
    // Payment (shipments workflow)
    CourierStatus["PAYMENT_CONFIRMED"] = "PAYMENT_CONFIRMED";
    // C. Kho gửi & trung chuyển
    CourierStatus["IN_ORIGIN_WAREHOUSE"] = "IN_ORIGIN_WAREHOUSE";
    CourierStatus["IN_TRANSIT"] = "IN_TRANSIT";
    CourierStatus["IN_DEST_WAREHOUSE"] = "IN_DEST_WAREHOUSE";
    // D. Giao hàng (delivery)
    CourierStatus["OUT_FOR_DELIVERY"] = "OUT_FOR_DELIVERY";
    CourierStatus["DELIVERY_FAILED"] = "DELIVERY_FAILED";
    CourierStatus["DELIVERED_SUCCESS"] = "DELIVERED_SUCCESS";
    // E. Chuyển hoàn & kết thúc vòng đời
    CourierStatus["RETURN_CREATED"] = "RETURN_CREATED";
    CourierStatus["RETURN_IN_TRANSIT"] = "RETURN_IN_TRANSIT";
    CourierStatus["RETURNED_TO_ORIGIN"] = "RETURNED_TO_ORIGIN";
    CourierStatus["RETURN_COMPLETED"] = "RETURN_COMPLETED";
    CourierStatus["DISPOSED"] = "DISPOSED";
    CourierStatus["CLOSED"] = "CLOSED";
})(CourierStatus || (CourierStatus = {}));
