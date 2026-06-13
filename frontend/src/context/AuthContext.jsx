import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, setToken, getToken, messagesAPI } from '../services/api';
import { io as socketIO } from 'socket.io-client';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => { try { return JSON.parse(localStorage.getItem('df2_user')||'null'); } catch { return null; } });
  const [socket,      setSocket]      = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('df2_access');
    if (stored) { setToken(stored); authAPI.me().then(r => setCurrentUser(r.data.user)).catch(() => clearSession()).finally(() => setLoading(false)); }
    else setLoading(false);
  }, []);

  useEffect(() => {
    if (!currentUser || !getToken()) { socket?.disconnect(); setSocket(null); return; }
    const s = socketIO(SOCKET_URL, { auth:{ token:getToken() }, reconnectionAttempts:5, transports:['websocket'] });
    s.on('new_message', msg => {
      setUnreadCount(n => n+1);
      toast(`New message from ${msg.from?.name||'Someone'}`, { icon:'💬', duration:4000 });
      window.dispatchEvent(new CustomEvent('new_socket_message', { detail:msg }));
    });
    s.on('message_sent', msg => window.dispatchEvent(new CustomEvent('message_sent', { detail:msg })));
    setSocket(s);
    messagesAPI.unreadCount().then(r => setUnreadCount(r.data.count)).catch(()=>{});
    return () => s.disconnect();
  }, [currentUser?.id]);

  const save = (user, at, rt) => { setToken(at); localStorage.setItem('df2_refresh',rt); localStorage.setItem('df2_user',JSON.stringify(user)); setCurrentUser(user); };
  const clearSession = () => { setToken(''); ['df2_access','df2_refresh','df2_user'].forEach(k=>localStorage.removeItem(k)); setCurrentUser(null); setUnreadCount(0); };

  const register   = async d => { const r = await authAPI.register(d); return r.data; };
  const verifyOtp  = async (email,otp) => { const r = await authAPI.verifyOtp(email,otp); if (r.data.accessToken) save(r.data.user,r.data.accessToken,r.data.refreshToken); return r.data; };
  const resendOtp  = async email => { const r = await authAPI.resendOtp(email); return r.data; };
  const login      = async d => { const r = await authAPI.login(d); save(r.data.user,r.data.accessToken,r.data.refreshToken); return r.data; };
  const logout     = async () => { try { await authAPI.logout(localStorage.getItem('df2_refresh')); } catch(_){} socket?.disconnect(); clearSession(); toast.success('Signed out.'); };
  const refreshUser= async () => { try { const r=await authAPI.me(); setCurrentUser(r.data.user); localStorage.setItem('df2_user',JSON.stringify(r.data.user)); return r.data.user; } catch(_){ return currentUser; } };

  return <AuthContext.Provider value={{ currentUser, loading, socket, unreadCount, setUnreadCount, register, verifyOtp, resendOtp, login, logout, refreshUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
