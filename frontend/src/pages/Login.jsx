import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { loginComGoogle, loginComEmail, registrarComEmail } = useAuth();
  const navigate = useNavigate();

  const [modoCadastro, setModoCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const handleSubmitEmail = async (e) => {
    e.preventDefault();
    try {
      setCarregando(true);
      setErro('');

      if (modoCadastro) {
        await registrarComEmail(nome, email, senha);
      } else {
        await loginComEmail(email, senha);
      }

      navigate('/');
    } catch (error) {
      setErro(error.response?.data?.error || 'Não foi possível autenticar. Verifique os dados.');
    } finally {
      setCarregando(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setErro('');
      await loginComGoogle(credentialResponse.credential);
      navigate('/');
    } catch {
      setErro('Não foi possível autenticar com o Google. Tente novamente.');
    }
  };

  const alternarModo = () => {
    setModoCadastro((prev) => !prev);
    setErro('');
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-4">
      <div className="card shadow-sm border-0 p-4" style={{ maxWidth: '420px', width: '100%' }}>
        <div className="card-body">
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle p-3 mb-2">
              <ArrowLeftRight size={30} />
            </div>
            <h3 className="fw-bold mb-1">CambioSim</h3>
            <p className="text-muted small mb-0">
              {modoCadastro ? 'Crie sua conta para simular metas' : 'Entre para acessar suas simulações'}
            </p>
          </div>

          {erro && <div className="alert alert-danger py-2 small">{erro}</div>}

          <form onSubmit={handleSubmitEmail}>
            {modoCadastro && (
              <div className="mb-3">
                <label className="form-label small fw-semibold">Nome</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Seu nome completo"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="mb-3">
              <label className="form-label small fw-semibold">E-mail</label>
              <input
                type="email"
                className="form-control"
                placeholder="voce@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Senha</label>
              <input
                type="password"
                className="form-control"
                placeholder={modoCadastro ? 'Mínimo 6 caracteres' : 'Sua senha'}
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="btn btn-primary w-100 fw-semibold"
            >
              {carregando
                ? 'Aguarde...'
                : modoCadastro
                  ? 'Cadastrar'
                  : 'Entrar'}
            </button>
          </form>

          <div className="text-center mt-3">
            <button
              type="button"
              onClick={alternarModo}
              className="btn btn-link btn-sm text-decoration-none"
            >
              {modoCadastro
                ? 'Já tem uma conta? Faça login'
                : 'Não tem conta? Cadastre-se com e-mail'}
            </button>
          </div>

          <div className="d-flex align-items-center my-3">
            <hr className="flex-grow-1" />
            <span className="px-2 text-muted small">ou</span>
            <hr className="flex-grow-1" />
          </div>

          <div className="d-flex justify-content-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setErro('Falha ao conectar com a conta Google.')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}