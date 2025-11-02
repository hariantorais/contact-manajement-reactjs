import { useEffectOnce, useLocalStorage } from "react-use";
import { userLogout } from "../../lib/api/user-api";
import { useNavigate } from "react-router";

export const UserLogout = () => {
  const navigate = useNavigate();
  const [token, setToken] = useLocalStorage("token", "");
  async function handleLogout() {
    const response = await userLogout(token);
    const responseBody = await response.json();
    console.log(responseBody);
    if (response.status === 200) {
      setToken("");
      navigate("/login");
    } else {
      console.error("Logout failed");
    }
  }

  useEffectOnce(() => {
    handleLogout().then(() => console.log("logged out"));
  });
  return <></>;
};
