import dotenv from "dotenv"
import { saveInvoices } from "./save-invoice";

dotenv.config({ path: `${__dirname}/../.env`});

(async () => {
    await saveInvoices()
})()