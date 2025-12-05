import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FilePlus, 
  FileText, 
  Users, 
  Zap,
  Settings,
  HelpCircle
} from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();
  
  const navItems = [
    {
      section: 'Main',
      items: [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/create-rfp', label: 'Create RFP', icon: FilePlus },
        { path: '/rfps', label: 'All RFPs', icon: FileText },
        { path: '/vendors', label: 'Vendors', icon: Users },
      ]
    }
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Zap size={24} />
          </div>
          <span className="sidebar-logo-text">RFP Pro</span>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((section) => (
            <div key={section.section} className="nav-section">
              <div className="nav-section-title">{section.section}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || 
                  (item.path !== '/' && location.pathname.startsWith(item.path));
                
                return (
                  <NavLink key={item.path} to={item.path} className={`nav-link ${isActive ? 'active' : ''}`}>
                    <Icon className="nav-link-icon" size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        
        <div className="nav-section">
          <div className="nav-section-title">Support</div>
          <a href="#" className="nav-link">
            <HelpCircle className="nav-link-icon" size={20} />
            <span>Help Center</span>
          </a>
          <a href="#" className="nav-link">
            <Settings className="nav-link-icon" size={20} />
            <span>Settings</span>
          </a>
        </div>
      </aside>
      
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;


