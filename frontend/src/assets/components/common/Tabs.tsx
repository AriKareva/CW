import React, { useState } from 'react';

interface Tab {
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultActive?: number;
}

const Tabs: React.FC<TabsProps> = ({ tabs, defaultActive = 0 }) => {
  const [active, setActive] = useState(defaultActive);

  return (
    <div>
      <div className="tabs">
        {tabs.map((tab, index) => (
          <div
            key={index}
            className={`tab ${active === index ? 'active' : ''}`}
            onClick={() => setActive(index)}
          >
            {tab.label}
          </div>
        ))}
      </div>
      <div className="tab-panels">
        {tabs.map((tab, index) => (
          <div key={index} className={`tab-panel ${active === index ? 'active' : ''}`}>
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(Tabs);