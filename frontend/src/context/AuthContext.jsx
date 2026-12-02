import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('@CambioSim:usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const salvarSessao = (data) => {
    localStorage.setItem('@CambioSim:token', data.token);
    localStorage.setItem('@CambioSim:usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
  };

  const atualizarUsuario = (novosDados) => {
    localStorage.setItem('@CambioSim:usuario', JSON.stringify(novosDados));
    setUsuario(novosDados);
  };

  const loginComGoogle = async (credential) => {
    const { data } = await api.post('/auth/google', { credential });
    salvarSessao(data);
  };

  const loginComEmail = async (email, senha) => {
    const { data } = await api.post('/auth/login', { email, senha });
    salvarSessao(data);
  };

  const registrarComEmail = async (nome, email, senha) => {
    const { data } = await api.post('/auth/register', { nome, email, senha });
    salvarSessao(data);
  };

  const logout = () => {
    localStorage.removeItem('@CambioSim:token');
    localStorage.removeItem('@CambioSim:usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado: !!usuario,
        loginComGoogle,
        loginComEmail,
        registrarComEmail,
        atualizarUsuario,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);