// Caminho: src/components/FormularioItem.tsx | Ação: CRIAR
import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  formatarMoeda,
  isoParaData,
  mascararData,
  mascararMoeda,
  moedaParaNumero,
  numeroParaCampoMoeda,
  validarData,
} from '../lib/formatadores';
import type { DadosItem } from '../services/itens';
import { cores, raio } from '../theme';
import type { AlteracaoFoto, ArquivoLocal } from '../types/arquivos';
import { CATEGORIAS, Categoria, Comodo, Item } from '../types/banco';
import { Botao } from './Botao';
import { CampoTexto } from './CampoTexto';
import { Chips } from './Chips';
import { Mensagem } from './Mensagem';
import { SeletorFoto } from './SeletorFoto';
import { TelaFormulario } from './TelaFormulario';

interface Props {
  casaId: string;
  comodos: Comodo[];
  comodoInicialId?: string; // cômodo escolhido ao cadastrar
  item?: Item; // preenchido ao editar
  textoBotao: string;
  onSalvar: (dados: DadosItem, foto: AlteracaoFoto) => Promise<void>;
}

interface Erros {
  nome?: string;
  comodo?: string;
  quantidade?: string;
  garantia?: string;
  dataCompra?: string;
}

export function FormularioItem({
  casaId,
  comodos,
  comodoInicialId,
  item,
  textoBotao,
  onSalvar,
}: Props) {
  const valorRef = useRef<TextInputInstance>(null);
  const quantidadeRef = useRef<TextInputInstance>(null);

  const [nome, setNome] = useState(item?.nome ?? '');
  const [comodoId, setComodoId] = useState<string | null>(
    item?.room_id ?? comodoInicialId ?? comodos[0]?.id ?? null
  );
  const [valor, setValor] = useState(item ? numeroParaCampoMoeda(item.valor_estimado) : '');
  const [quantidade, setQuantidade] = useState(String(item?.quantidade ?? 1));
  const [garantia, setGarantia] = useState(isoParaData(item?.garantia_ate ?? null));
  const [categoria, setCategoria] = useState<Categoria>(item?.categoria ?? 'Outros');
  const [dataCompra, setDataCompra] = useState(isoParaData(item?.data_compra ?? null));
  const [serie, setSerie] = useState(item?.numero_serie ?? '');
  const [observacoes, setObservacoes] = useState(item?.observacoes ?? '');
  const [fotoLocal, setFotoLocal] = useState<ArquivoLocal | null>(null);
  const [fotoRemovida, setFotoRemovida] = useState(false);

  const temDetalhes =
    !!item &&
    (item.categoria !== 'Outros' || !!item.data_compra || !!item.numero_serie || !!item.observacoes);
  const [maisDetalhes, setMaisDetalhes] = useState(temDetalhes);

  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const qtdNumero = Number.parseInt(quantidade, 10);
  const totalPrevisto =
    Number.isInteger(qtdNumero) && qtdNumero > 0 ? qtdNumero * moedaParaNumero(valor) : 0;

  async function salvar() {
    setErroGeral(null);
    const novos: Erros = {};

    if (nome.trim().length < 2) novos.nome = 'Digite o nome do item.';
    if (!comodoId) novos.comodo = 'Escolha o cômodo.';
    if (!Number.isInteger(qtdNumero) || qtdNumero < 1 || qtdNumero > 9999) {
      novos.quantidade = 'Informe uma quantidade de 1 a 9999.';
    }
    const compra = validarData(dataCompra);
    const garantiaValidada = validarData(garantia);
    if (!compra.ok) novos.dataCompra = 'Data inválida. Use dia/mês/ano, por exemplo 25/12/2026.';
    if (!garantiaValidada.ok) novos.garantia = 'Data inválida. Use dia/mês/ano, por exemplo 25/12/2026.';

    setErros(novos);
    if (Object.keys(novos).length > 0) {
      if (novos.dataCompra) setMaisDetalhes(true);
      return;
    }
    if (!comodoId) return;

    const dados: DadosItem = {
      home_id: casaId,
      room_id: comodoId,
      nome: nome.trim(),
      categoria,
      quantidade: qtdNumero,
      valor_estimado: moedaParaNumero(valor),
      data_compra: compra.ok ? compra.iso : null,
      numero_serie: serie.trim() || null,
      garantia_ate: garantiaValidada.ok ? garantiaValidada.iso : null,
      observacoes: observacoes.trim() || null,
    };

    const alteracaoFoto: AlteracaoFoto = fotoLocal
      ? { tipo: 'trocar', arquivo: fotoLocal }
      : fotoRemovida
        ? { tipo: 'remover' }
        : { tipo: 'manter' };

    setSalvando(true);
    try {
      await onSalvar(dados, alteracaoFoto);
    } catch (e) {
      setErroGeral(e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <TelaFormulario>
      {erroGeral ? <Mensagem tipo="erro" texto={erroGeral} /> : null}

      <SeletorFoto
        fotoPath={item?.foto_path ?? null}
        fotoLocal={fotoLocal}
        removida={fotoRemovida}
        onEscolher={(arquivo) => {
          setFotoLocal(arquivo);
          setFotoRemovida(false);
        }}
        onRemover={() => {
          setFotoLocal(null);
          setFotoRemovida(!!item?.foto_path);
        }}
      />

      <CampoTexto
        rotulo="Nome do item"
        value={nome}
        onChangeText={setNome}
        erro={erros.nome}
        autoCapitalize="sentences"
        maxLength={120}
        returnKeyType="next"
        onSubmitEditing={() => valorRef.current?.focus()}
      />

      <View style={estilos.bloco}>
        <Text style={estilos.rotulo}>Cômodo</Text>
        <Chips
          opcoes={comodos.map((c) => ({ id: c.id, rotulo: c.nome }))}
          valor={comodoId}
          onChange={setComodoId}
        />
        {erros.comodo ? <Text style={estilos.erro}>{erros.comodo}</Text> : null}
      </View>

      <CampoTexto
        ref={valorRef}
        rotulo="Valor unitário (R$)"
        value={valor}
        onChangeText={(texto) => setValor(mascararMoeda(texto))}
        placeholder="0,00"
        keyboardType="number-pad"
        returnKeyType="next"
        onSubmitEditing={() => quantidadeRef.current?.focus()}
      />

      <CampoTexto
        ref={quantidadeRef}
        rotulo="Quantidade"
        value={quantidade}
        onChangeText={(texto) => setQuantidade(texto.replace(/\D/g, '').slice(0, 4))}
        erro={erros.quantidade}
        keyboardType="number-pad"
      />
      {totalPrevisto > 0 ? (
        <Text style={estilos.total}>Total do item: {formatarMoeda(totalPrevisto)}</Text>
      ) : null}

      <CampoTexto
        rotulo="Garantia até (opcional)"
        value={garantia}
        onChangeText={(texto) => setGarantia(mascararData(texto))}
        erro={erros.garantia}
        placeholder="dd/mm/aaaa"
        keyboardType="number-pad"
        maxLength={10}
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => setMaisDetalhes((aberto) => !aberto)}
        style={estilos.alternar}
      >
        <Ionicons
          name={maisDetalhes ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={cores.destaque}
        />
        <Text style={estilos.alternarTexto}>
          {maisDetalhes ? 'Menos detalhes' : 'Mais detalhes (categoria, compra, série, observações)'}
        </Text>
      </Pressable>

      {maisDetalhes ? (
        <View>
          <View style={estilos.bloco}>
            <Text style={estilos.rotulo}>Categoria</Text>
            <Chips
              opcoes={CATEGORIAS.map((c) => ({ id: c, rotulo: c }))}
              valor={categoria}
              onChange={(id) => setCategoria(id as Categoria)}
            />
          </View>

          <CampoTexto
            rotulo="Data da compra (opcional)"
            value={dataCompra}
            onChangeText={(texto) => setDataCompra(mascararData(texto))}
            erro={erros.dataCompra}
            placeholder="dd/mm/aaaa"
            keyboardType="number-pad"
            maxLength={10}
          />

          <CampoTexto
            rotulo="Número de série (opcional)"
            value={serie}
            onChangeText={setSerie}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={100}
          />

          <CampoTexto
            rotulo="Observações (opcional)"
            value={observacoes}
            onChangeText={setObservacoes}
            multiline
            maxLength={2000}
            style={estilos.observacoes}
          />
        </View>
      ) : null}

      <Botao titulo={textoBotao} onPress={salvar} carregando={salvando} />
    </TelaFormulario>
  );
}

const estilos = StyleSheet.create({
  bloco: { marginBottom: 16 },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.texto, marginBottom: 8 },
  erro: { marginTop: 6, fontSize: 14, color: cores.erro },
  total: { marginTop: -8, marginBottom: 16, fontSize: 14, color: cores.textoSuave },
  alternar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderRadius: raio.md,
    backgroundColor: cores.destaqueClaro,
  },
  alternarTexto: { flex: 1, fontSize: 15, fontWeight: '600', color: cores.destaqueEscuro },
  observacoes: { minHeight: 96, textAlignVertical: 'top' },
});
