import path from "path";
import { getOrders } from "./order";
import { getFullMonth } from "./utils";
import { createWriteStream, existsSync, mkdirSync, writeFileSync, writeSync } from "fs";
import axios from "axios";
import { getToken } from "./token";

export const saveInvoices = async () => {
  const date = process.argv[2];
  const orders = await getOrders(date);
  let token = null,
    apikey = "",
    invoiceApiPath = "";
  if (orders.length) {
    token = await getToken();
    apikey = process.env.X_APIKEY as string;
    invoiceApiPath = process.env.INVOICE_PATH as string;
  }

  for (let order of orders) {
    //console.log("Orders: ", orders)
    const monthIndex = new Date(order.creationDate).getMonth() + 1;
    const month = getFullMonth(monthIndex);
    const mainFolder = process.env.INVOICES_LOCAL_PATH as string;
    const creationDate =  new Date(order.creationDate)
    const invoiceName = `${creationDate.getFullYear()}-${month}-${creationDate.getDate()}.pdf`;
    const invoicesBasePath = path.join(
      mainFolder,
      "invoices"
    );
    const invoiceFullPath = path.join(invoicesBasePath, invoiceName)
    if (existsSync(invoiceFullPath)) {
        console.info(`The invoice: ${invoiceName} is already saved`)
        continue;
    }
    // Be sure that invoices folder exists
    mkdirSync(invoicesBasePath, { recursive: true });
    const params = new URLSearchParams();
    params.append("orderReference", order.id);
    const writeStream = createWriteStream(invoiceFullPath);
    axios
      .get(invoiceApiPath, {
        responseType: "stream",
        params,
        headers: { Authorization: `Bearer ${token}`, 'x-apikey': apikey },
      }).then((response) => {
        response.data.pipe(writeStream);
        writeStream.on("close", () => {
            console.info(`The invoice: ${invoiceName} was successfully saved`)
        })
      }).catch(error => {
        console.error(`Failed to save the invoice: ${invoiceName}`, error)
      })
  }
}
