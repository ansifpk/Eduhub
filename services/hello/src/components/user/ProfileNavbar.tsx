import React from "react";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { NavLink } from "react-router-dom";
import {
  BookOpen,
  CreditCard,
  MessageSquare,
  Settings,
  Ticket,
  User,
} from "lucide-react";

const tabTriggerClass =
  "flex-none h-auto rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-sm";

const ProfileNavbar = ({value}:{value:string}) => {
    
  return (
    <div className="mt-6 w-full overflow-x-auto px-4 pb-1">
      <div className="mx-auto w-max">
        <Tabs defaultValue={value}>
          <TabsList className="h-auto gap-1 rounded-full border bg-muted p-1 shadow-sm">
            <TabsTrigger value="Profile" className={tabTriggerClass}>
              <NavLink to={"/user/profile"} className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="Courses" className={tabTriggerClass}>
              <NavLink
                to={"/user/profile/course"}
                className="flex items-center gap-2"
              >
                <BookOpen className="h-4 w-4" />
                Courses
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="Messages" className={tabTriggerClass}>
              <NavLink
                to={"/user/profile/message"}
                className="flex items-center gap-2"
              >
                <MessageSquare className="h-4 w-4" />
                Messages
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="Coupons" className={tabTriggerClass}>
              <NavLink
                to={"/user/profile/coupon"}
                className="flex items-center gap-2"
              >
                <Ticket className="h-4 w-4" />
                Coupons
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="Plans" className={tabTriggerClass}>
              <NavLink
                to={"/user/profile/plan"}
                className="flex items-center gap-2"
              >
                <CreditCard className="h-4 w-4" />
                Plans
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="Settings" className={tabTriggerClass}>
              <NavLink
                to={"/user/profile/settings"}
                className="flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                Settings
              </NavLink>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
};

export default React.memo(ProfileNavbar);
