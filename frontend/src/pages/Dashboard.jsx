import { useEffect, useState } from 'react';
import { ArrowLeftRight, LogOut, PlusCircle, RefreshCw, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const formatarBRL = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Dashboard() {
  const { usuario, logout } = useAuth();

  const [cotacoes, setCotacoes] = useState(null);
  const [simulacoes, setSimulacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const [descricao, setDescricao] = useState('');
  const [moeda, setMoeda] = useState('USD');
  const [valorEstrangeiro, setValorEstrangeiro] = useState('');

  const carregarDados = async () => {
    try {
      setCarregando(true);
      setErro('');
      const [resCotacoes, resSimulacoes] = await Promise.all([
        api.get('/cotacoes'),
        api.get('/simulacoes'),
      ]);
      setCotacoes(resCotacoes.data);
      setSimulacoes(resSimulacoes.data);
    } catch {
      setErro('Erro ao carregar cotações e simulações.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const handleCriarSimulacao = async (e) => {
    e.preventDefault();
    if (!descricao.trim() || !valorEstrangeiro || Number(valorEstrangeiro) <= 0) {
      setErro('Informe uma descrição e um valor maior que zero.');
      return;
    }

    try {
      setSalvando(true);
      setErro('');
      const { data } = await api.post('/simulacoes', {
        descricao: descricao.trim(),
        moeda,
        valor_estrangeiro: Number(valorEstrangeiro),
      });
      setSimulacoes((prev) => [data, ...prev]);
      setDescricao('');
      setValorEstrangeiro('');
    } catch {
      setErro('Não foi possível salvar a simulação.');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    try {
      await api.delete(`/simulacoes/${id}`);
      setSimulacoes((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setErro('Erro ao excluir a simulação.');
    }
  };

  const previaBRL =
    cotacoes && valorEstrangeiro > 0 ? Number(valorEstrangeiro) * cotacoes[moeda] : 0;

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
        {erro && <div className="alert alert-danger">{erro}</div>}

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">Cotações em Tempo Real (AwesomeAPI)</h5>
          <button
            onClick={carregarDados}
            disabled={carregando}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
          >
            <RefreshCw size={15} /> Atualizar
          </button>
        </div>

        <div className="row g-3 mb-4">
          {[
            { sigla: 'USD', nome: 'Dólar Americano' },
            { sigla: 'EUR', nome: 'Euro' },
            { sigla: 'BTC', nome: 'Bitcoin' },
          ].map((item) => (
            <div className="col-md-4" key={item.sigla}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">{item.nome} ({item.sigla})</div>
                  <div className="fs-4 fw-bold text-primary mt-1">
                    {cotacoes ? formatarBRL(cotacoes[item.sigla]) : 'Carregando...'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <h5 className="fw-bold mb-3">Nova Simulação de Meta</h5>
            <form onSubmit={handleCriarSimulacao} className="row g-3 align-items-end">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Objetivo / Descrição</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ex: Viagem, Notebook, Reserva"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-2">
                <label className="form-label small fw-semibold">Moeda</label>
                <select
                  className="form-select"
                  value={moeda}
                  onChange={(e) => setMoeda(e.target.value)}
                >
                  <option value="USD">USD (Dólar)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="BTC">BTC (Bitcoin)</option>
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Valor em {moeda}</label>
                <input
                  type="number"
                  step="any"
                  min="0.000001"
                  className="form-control"
                  placeholder="0.00"
                  value={valorEstrangeiro}
                  onChange={(e) => setValorEstrangeiro(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-3 d-grid">
                <button
                  type="submit"
                  disabled={salvando}
                  className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                >
                  <PlusCircle size={18} />
                  {salvando ? 'Salvando...' : 'Simular e Salvar'}
                </button>
              </div>
            </form>

            {previaBRL > 0 && (
              <div className="mt-3 text-muted small">
                Estimativa atual: <strong className="text-dark">{formatarBRL(previaBRL)}</strong>
              </div>
            )}
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <h5 className="fw-bold mb-3">Minhas Simulações Salvas</h5>

            {carregando ? (
              <p className="text-muted mb-0">Carregando histórico...</p>
            ) : simulacoes.length === 0 ? (
              <p className="text-muted mb-0">Nenhuma simulação cadastrada ainda.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Descrição</th>
                      <th>Moeda</th>
                      <th>Valor Estrangeiro</th>
                      <th>Cotação na Data</th>
                      <th>Total em Reais</th>
                      <th>Data</th>
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simulacoes.map((sim) => (
                      <tr key={sim.id}>
                        <td className="fw-semibold">{sim.descricao}</td>
                        <td>
                          <span className="badge bg-secondary">{sim.moeda}</span>
                        </td>
                        <td>{sim.valor_estrangeiro}</td>
                        <td>{formatarBRL(sim.cotacao)}</td>
                        <td className="fw-bold text-success">{formatarBRL(sim.valor_brl)}</td>
                        <td className="small text-muted">
                          {new Date(sim.createdAt).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="text-end">
                          <button
                            onClick={() => handleExcluir(sim.id)}
                            className="btn btn-sm btn-outline-danger"
                            title="Excluir simulação"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}