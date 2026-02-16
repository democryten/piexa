import { useStore } from './store';
import { RegisterScreen } from './components/RegisterScreen';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { ProfilePanel } from './components/ProfilePanel';
import { SettingsPanel } from './components/SettingsPanel';
import { GiftPanel } from './components/GiftPanel';
import { UserProfileView } from './components/UserProfileView';

export function App() {
  const { screen, settings } = useStore();

  if (screen === 'register') {
    return <RegisterScreen />;
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden" style={{ fontFamily: settings.font, background: '#07070d' }}>
      <Sidebar />
      <ChatView />
      <ProfilePanel />
      <SettingsPanel />
      <GiftPanel />
      <UserProfileView />
    </div>
  );
}
