"use client";

import { callApi } from "@/lib/callApi";
import { RideListType } from "@/lib/types/ride-filters";
import { Button, Select } from "@mantine/core";
import { useState, useEffect } from "react";
import { RiUserAddFill, RiSaveFill, RiCloseLine } from "react-icons/ri";

interface AddRideAgentProps {
    ride: RideListType;
    users: {emp_id: number, first_name: string, email: string, phone: string}[];
}

const AgentName = ({ name }: { name: string }) => {
  return (
    <div className="font-medium dark:text-gray-400">
      {name}
    </div>
  );
};

const AddAgentButton = ({ setAddAgent }: { setAddAgent: (addAgent: boolean) => void }) => {
  return (
    <Button style={{ border: 'none', color: 'var(--brand-primary)', background: 'none', padding: '0', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => {
      setAddAgent(true);
    }}>
      <RiUserAddFill size={16} /> <span className="text-sm">Add</span>
    </Button>
  );
};

const SelectAgent = ({ users, setAddAgent, setAgent, ride }: { users: {emp_id: number, first_name: string, email: string, phone: string}[], setAddAgent: (addAgent: boolean) => void, setAgent: (agent: {emp_id: number, first_name: string, email: string, phone: string} | null) => void, ride: RideListType }) => {
  const [agentId, setAgentId] = useState<string | null>(null);

  const handleSave = async () => {
    const agent = users.find((user) => user.emp_id.toString() === agentId);
    if (agent) {
      setAgent({emp_id: agent.emp_id, first_name: agent.first_name, email: agent.email, phone: agent.phone});
      console.log(agent);
      try {
        const response = await callApi({
          employee_id: agent.emp_id,
          b2bpartner_type: ride.b2bpartner_type,
          ride_id: ride.ride_id,
          sql: 134679921,
          version: "1.0",
        }, true);
        if (response.success) {
          setAddAgent(false);
        }
      } catch (error) {
        console.error(error);
        setAddAgent(false);
      }
    } else {
      setAgent(null);
    }
    setAddAgent(false);
  };

  return (
    <div className="flex gap-2">
      <Select
        placeholder="Select Agent"
        data={users.map((user) => ({ label: user.first_name, value: user.emp_id.toString() }))}
        onChange={(value) => setAgentId(value as string)}
      />
      <Button style={{ border: 'none', color: 'var(--brand-primary)', background: 'none', padding: '0', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={handleSave}>
        <RiSaveFill size={16} /> <span className="text-sm">Save</span>
      </Button>
      <Button style={{ border: 'none', color: 'var(--brand-primary)', background: 'none', padding: '0', display: 'flex', alignItems: 'center', gap: '4px' }} onClick={() => {
        setAddAgent(false);
      }}>
        <RiCloseLine size={16} /> <span className="text-sm">Cancel</span>
      </Button>
    </div>
  );
};

const AddRideAgent = ({ ride, users }: AddRideAgentProps) => {
  const [addAgent, setAddAgent] = useState(false);
  const [agent, setAgent] = useState<{emp_id: number, first_name: string, email: string, phone: string} | null>(null);

  useEffect(() => {
    if (ride.agent_name) {
      setAgent({emp_id: 0, first_name: ride.agent_name, email: '', phone: ''});
    }
  }, []);

  return (
    <div>
      {[141032905, 141032906].includes(ride.b2bpartner_type) ? <AgentName name={''} /> : (
        agent?.first_name ? <AgentName name={agent.first_name} /> : addAgent ? <SelectAgent setAddAgent={setAddAgent} setAgent={setAgent} users={users} ride={ride} /> : <AddAgentButton setAddAgent={setAddAgent} />
      )}
    </div>
  );
};

export default AddRideAgent;