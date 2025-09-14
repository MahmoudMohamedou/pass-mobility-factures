import axios from "axios";
import { getToken } from "./token";

interface PaymentSchedules {
      id: string;
      creationDate: string;
      paymentScheduleStatus: string
      orderId: string
}
interface Order {
  paymentSchedules: [
    PaymentSchedules
  ];
}



export const getOrders = async (date?: string): Promise<Omit<PaymentSchedules,"paymentScheduleStatus" | "orderId">[]> => {
  try {
    const { ORDER_PATH, mobilityAccountId, X_APIKEY } = process.env as {
      [key in "ORDER_PATH" | "mobilityAccountId" | "X_APIKEY"]: string;
    };

    const params = new URLSearchParams();
    params.append("size", "5000");
    params.append("sort", "creationDate,desc");
    params.append("mobilityAccountId", mobilityAccountId);
    date && params.append("startDate", new Date(date).toISOString());

    const token = await getToken();

    const orders = await axios.get(ORDER_PATH, {
      params,
      headers: { "x-apikey": X_APIKEY, Authorization: `Bearer ${token}` },
    });
    return orders.data.content.map((order: Order) => {
        const payment = order.paymentSchedules.filter(payment => payment.paymentScheduleStatus === 'PAID')[0];
        return { id : `${payment?.orderId}_${payment?.id }`, creationDate: payment?.creationDate.split("+")[0] }
    } );
  } catch (error) {
    console.error("Failed to get Orders", error);
  }
  return [];
};
