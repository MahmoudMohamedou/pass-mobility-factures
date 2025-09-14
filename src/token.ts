import axios from "axios";
import jwt from "jsonwebtoken";
import { readFileSync, writeFileSync } from "fs";

const LOCAL_TOKEN_PATH = ".token";

const getTokenFromLocal = () => {
  try {
    return readFileSync(`${__dirname}/../${LOCAL_TOKEN_PATH}`, { encoding: "utf8" });
  } catch (error) {
    console.error("Failed to read file .token", error);
  }
};

const isTokenValid = (token: string) => {
  const decodeToken = jwt.decode(token) as jwt.JwtPayload;
  return decodeToken.exp! >= Math.floor(Date.now() / 1000);
};
export const getToken = async (): Promise<string | null> => {
  // start to look if it is available localy and still valid

  const currentToken = getTokenFromLocal();
  if (currentToken && isTokenValid(currentToken)) return currentToken;

  const env = process.env as {
    [key in
      | "KEYCLOACK_USERNAME"
      | "KEYCLOACK_TOKEN_PATH"
      | "KEYCLOACK_PASSWORD"
      | "KEYCLOACK_CLIENT_ID"]: string;
  };
  try {
    const postForm = new URLSearchParams();
    postForm.append("username", env.KEYCLOACK_USERNAME);
    postForm.append("password", env.KEYCLOACK_PASSWORD);
    postForm.append("client_id", env.KEYCLOACK_CLIENT_ID);
    postForm.append("grant_type", "password");
    const response = await axios.post(env.KEYCLOACK_TOKEN_PATH, postForm, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    console.info("Get Token successfully from keycloack")
    const token = response.data.access_token;
    // store token localy
    writeFileSync(LOCAL_TOKEN_PATH, token);
    return token;
  } catch (error) {
    console.error("Failed to get token from keycloack", error);
  }

  return null;
};
