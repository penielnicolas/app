import { Outlet } from "react-router-dom";
import Header from "../common/Header";
import { useAuth } from "../contexts/auth";
import { useRef, useState } from "react";
import { apps } from "../config";
import AppsModal from "../components/AppsModal";


const AppLayout = () => {
    const { currentUser } = useAuth();
    const [isAppsModalOpen, setIsAppsModalOpen] = useState(false);
    const anchorRef = useRef(null);

    return (
        <div>
            <Header
                anchorRef={anchorRef}
                currentUser={currentUser}
                openAppsMenu={() => setIsAppsModalOpen(true)}
            />

            <Outlet />

            <AppsModal
                apps={apps}
                anchorRef={anchorRef}
                isOpen={isAppsModalOpen}
                onClose={() => setIsAppsModalOpen(false)}
            />
        </div>
    )
};

export default AppLayout;