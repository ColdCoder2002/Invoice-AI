import OrganizationForm from "../components/settings/OrganizationForm.jsx";
import PlanCard from "../components/settings/PlanCard.jsx";
import TeamCard from "../components/settings/TeamCard.jsx";
import { PageHeader } from "../components/ui/Page.jsx";
import { useRole } from "../hooks/useRole.js";

const Settings = () => {
  const { isOwner } = useRole();
  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <OrganizationForm readOnly={!isOwner} />
        <div className="space-y-6">
          <PlanCard canUpgrade={isOwner} />
          {isOwner && <TeamCard />}
        </div>
      </div>
    </>
  );
};

export default Settings;
