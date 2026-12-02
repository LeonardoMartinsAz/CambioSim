import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, Camera, LogOut, Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Perfil() {
  const { usuario, atualizarUsuario, logout } = useAuth();

  const [nome, setNome] = useState(usuario?.nome || '');
  const [arquivoFoto, setArquivoFoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(usuario?.foto || '');
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const handleSelecionarFoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setArquivoFoto(file);
    setPreviewUrl(URL.createObjectURL(file));
    setMensagem('');
    setErro('');
  };

  const handleSalvar = async (e) => {
    e.preventDefault();

    if (!nome.trim()) {
      setErro('Informe o seu nome.');
      return;
    }

    try {
      setSalvando(true);
      setErro('');
      setMensagem('');

      const formData = new FormData();
      formData.append('nome', nome.trim());
      if (arquivoFoto) {
        formData.append('foto', arquivoFoto);
      }

      const { data } = await api.put('/usuarios/perfil', formData);
      atualizarUsuario(data.usuario);
      setArquivoFoto(null);
      setMensagem('Perfil atualizado com sucesso!');
    } catch (error) {
      setErro(error.response?.data?.error || 'Não foi possível atualizar o perfil.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-dark bg-primary shadow-sm py-3">
        <div className="container d-flex align-items-center justify-content-between">
          <Link to="/" className="navbar-brand fw-bold d-flex align-items-center gap-2 fs-4 mb-0">
            <ArrowLeftRight size={26} /> CambioSim
          </Link>

          <div className="d-flex align-items-center gap-3 ms-auto text-white">
            <Link
              to="/perfil"
              className="d-flex align-items-center gap-2 text-white text-decoration-none"
              title="Editar perfil"
            >
              {usuario?.foto && (
                <img
                  src={usuario.foto}
                  alt={usuario.nome}
                  referrerPolicy="no-referrer"
                  className="rounded-circle border border-2 border-white border-opacity-75"
                  style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                />
              )}
              <span className="fw-medium d-none d-sm-inline">{usuario?.nome}</span>
            </Link>
            <button
              onClick={logout}
              className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 px-3 py-2"
            >
              <LogOut size={16} /> Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <div className="mx-auto" style={{ maxWidth: '520px' }}>
          <Link
            to="/"
            className="btn btn-link text-decoration-none px-0 mb-3 d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={16} /> Voltar para o painel
          </Link>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-1">Meu Perfil</h4>
              <p className="text-muted small mb-4">
                Altere seu nome de exibição ou envie uma nova foto de perfil.
              </p>

              {mensagem && <div className="alert alert-success py-2 small">{mensagem}</div>}
              {erro && <div className="alert alert-danger py-2 small">{erro}</div>}

              <form onSubmit={handleSalvar}>
                <div className="text-center mb-4">
                  <div className="position-relative d-inline-block">
                    <img
                      src={previewUrl}
                      alt={nome}
                      referrerPolicy="no-referrer"
                      className="rounded-circle border shadow-sm object-fit-cover"
                      width="110"
                      height="110"
                    />
                    <label
                      htmlFor="input-foto"
                      className="btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0 shadow"
                      style={{ width: '36px', height: '36px', padding: '6px' }}
                      title="Escolher foto"
                    >
                      <Camera size={18} />
                    </label>
                    <input
                      id="input-foto"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="d-none"
                      onChange={handleSelecionarFoto}
                    />
                  </div>
                  <div className="form-text mt-2">
                    Clique no ícone da câmera para selecionar uma foto (JPG, PNG ou WEBP até 5 MB).
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Nome</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">E-mail</label>
                  <input
                    type="email"
                    className="form-control bg-light"
                    value={usuario?.email || ''}
                    disabled
                  />
                </div>

                <button
                  type="submit"
                  disabled={salvando}
                  className="btn btn-primary w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
                >
                  <Save size={18} />
                  {salvando ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}