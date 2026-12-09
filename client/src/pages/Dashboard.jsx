import { useSelector } from "react-redux";
import ProfileCard from "../components/ProfileCard";
import LookupBox from "../components/LookupBox";

// own profile is already in the store (loaded by login / fetchMe)
const Dashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const canLookup = user.role === "MANAGER" || user.role === "HR";

  return (
    <>
      {canLookup && <LookupBox />}
      <ProfileCard employee={user} />
    </>
  );
};

export default Dashboard;
