# FrontEnd/frontend_safe.py
# Versão segura e adaptada do frontend baseada em FrontEnd/frontend.py
# Usa endpoints públicos do backend e trata erros na apresentação de dados

import streamlit as st
import requests
import pandas as pd
import json
from datetime import datetime
import os
import time

st.set_page_config(page_title="SGE — Frontend Seguro", layout="wide", page_icon="🏥")

# --- Configuração da API ---
DEFAULT_API_BASE = os.getenv('API_BASE_URL', "http://localhost:5000/api")
if 'api_base' not in st.session_state:
    st.session_state.api_base = DEFAULT_API_BASE

# Estado da sessão --- token opcional para compatibilidade futura
if 'token' not in st.session_state:
    st.session_state.token = None
if 'user' not in st.session_state:
    st.session_state.user = None
if 'last_api_error' not in st.session_state:
    st.session_state.last_api_error = None

# --- Helpers robustos ---
def build_url(endpoint: str) -> str:
    base = st.session_state.api_base.rstrip('/')
    endpoint = endpoint.lstrip('/')
    return f"{base}/{endpoint}"

def safe_json(resp):
    try:
        return resp.json()
    except Exception:
        return resp.text

def api_request(endpoint, method='GET', data=None, params=None, timeout=10):
    headers = {}
    if st.session_state.token:
        headers['Authorization'] = f"Bearer {st.session_state.token}"
    url = build_url(endpoint)
    try:
        if method == 'GET':
            resp = requests.get(url, headers=headers, params=params, timeout=timeout)
        elif method == 'POST':
            headers['Content-Type'] = 'application/json'
            resp = requests.post(url, headers=headers, json=data, timeout=timeout)
        elif method == 'PUT':
            headers['Content-Type'] = 'application/json'
            resp = requests.put(url, headers=headers, json=data, timeout=timeout)
        elif method == 'DELETE':
            resp = requests.delete(url, headers=headers, timeout=timeout)
        else:
            return False, f"Method {method} not supported", None

        status = resp.status_code
        if 200 <= status < 300:
            body = safe_json(resp)
            return True, body, status
        else:
            body = safe_json(resp)
            msg = ''
            try:
                msg = json.dumps(body)[:800] if isinstance(body, (dict, list)) else str(body)[:800]
            except Exception:
                msg = str(body)[:800]
            st.session_state.last_api_error = f"{status}: {msg}"
            return False, f"HTTP {status}: {msg}", status
    except requests.exceptions.RequestException as e:
        st.session_state.last_api_error = str(e)
        return False, f"Erro de conexão: {e}", None

def normalize_response(resp):
    if isinstance(resp, dict):
        if resp.get('success') and 'data' in resp:
            return resp['data']
        if 'data' in resp:
            return resp['data']
    return resp

def to_dataframe(data):
    if data is None:
        return pd.DataFrame()
    if isinstance(data, list):
        try:
            return pd.DataFrame(data)
        except Exception:
            return pd.DataFrame({'value': [json.dumps(x) for x in data]})
    if isinstance(data, dict):
        # procurar a principal lista dentro do dict
        for v in data.values():
            if isinstance(v, list):
                try:
                    return pd.DataFrame(v)
                except Exception:
                    return pd.DataFrame({'value': [json.dumps(x) for x in v]})
        try:
            return pd.DataFrame([data])
        except Exception:
            return pd.DataFrame({'value': [str(data)]})
    return pd.DataFrame({'value': [str(data)]})

# --- Endpoints públicos utilizados ---
ENDPOINTS = {
    'todas_tabelas': 'public/todas-tabelas',
    'estrutura_usuarios': 'public/estrutura-tabela/usuarios',
    'todos_usuarios': 'public/todos-usuarios',
    'ver_equipamentos': 'public/ver-equipamentos',
    'unidades_saude': 'public/unidades-saude',
    'manutencoes': 'public/manutencoes',
    'garantias': 'public/garantias',
    'teste_conexao': 'public/teste-conexao',
}

# --- UI: sidebar ---
with st.sidebar:
    st.title('SGE — Frontend Seguro')
    st.markdown('---')
    st.text_input('API_BASE_URL (override)', value=st.session_state.api_base, key='sidebar_api_base_input')
    if st.button('Aplicar API_BASE'):
        st.session_state.api_base = (st.session_state.sidebar_api_base_input or DEFAULT_API_BASE).strip()
        st.success(f'API base aplicada: {st.session_state.api_base}')
    st.markdown('---')
    st.write('Ações rápidas:')
    if st.button('Testar conexão (ping)'):
        with st.spinner('A testar...'):
            ok, resp, status = api_request(ENDPOINTS['teste_conexao'])
            if ok:
                st.success(f'Conexão OK — status {status}')
                st.write(normalize_response(resp))
            else:
                st.error(f'Falha: {resp}')
                st.info(build_url(ENDPOINTS['teste_conexao']))
    if st.button('Carregar todas tabelas (metadados)'):
        with st.spinner('A carregar...'):
            ok, resp, status = api_request(ENDPOINTS['todas_tabelas'])
            if ok:
                st.success(f'OK — status {status}')
                st.json(normalize_response(resp))
            else:
                st.error(f'Erro: {resp}')

# --- Páginas principais (baseadas no frontend.py original, simplificadas e robustas) ---
def page_dashboard():
    st.header('📊 Dashboard Geral')
    with st.spinner('Carregando dados...'):
        ok_e, equipamentos, s_e = api_request(ENDPOINTS['ver_equipamentos'])
        ok_u, unidades, s_u = api_request(ENDPOINTS['unidades_saude'])
        ok_usr, usuarios, s_usr = api_request(ENDPOINTS['todos_usuarios'])
    if not ok_e and not ok_u and not ok_usr:
        st.error('Erro ao carregar dados: ' + (st.session_state.last_api_error or 'Nenhuma resposta'))
        return
    # normalizar e converter
    equipamentos_data = normalize_response(equipamentos)
    unidades_data = normalize_response(unidades)
    usuarios_data = normalize_response(usuarios)
    df_e = to_dataframe(equipamentos_data)
    df_u = to_dataframe(unidades_data)
    df_usr = to_dataframe(usuarios_data)
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        st.metric('Total Equipamentos', len(df_e) if not df_e.empty else 0)
    with col2:
        st.metric('Unidades Sanitárias', len(df_u) if not df_u.empty else 0)
    with col3:
        st.metric('Usuários', len(df_usr) if not df_usr.empty else 0)
    with col4:
        if 'valor_compra' in df_e.columns:
            st.metric('Valor Total (USD)', f"${df_e['valor_compra'].sum():,.2f}")
        else:
            st.metric('Valor Total (USD)', '$0.00')
    st.markdown('---')
    if not df_e.empty:
        st.subheader('Top Marcas')
        if 'marca' in df_e.columns:
            st.bar_chart(df_e['marca'].value_counts().head(10))
        else:
            st.info('Campo "marca" não disponível nos dados de equipamentos')

def page_equipamentos():
    st.header('🎯 Gestão de Equipamentos (visualização)')
    if st.button('Carregar Equipamentos'):
        with st.spinner('Buscando equipamentos...'):
            ok, resp, status = api_request(ENDPOINTS['ver_equipamentos'])
            if not ok:
                st.error(f'Erro ao carregar equipamentos: {resp}')
                st.info(build_url(ENDPOINTS['ver_equipamentos']))
                return
            data = normalize_response(resp)
            df = to_dataframe(data)
            if df.empty:
                st.info('Nenhum equipamento retornado')
                return
            st.dataframe(df, use_container_width=True)
            # filtros auxiliares seguros
            if 'marca' in df.columns:
                marca = st.selectbox('Filtrar por marca (opcional)', options=['Todas'] + df['marca'].dropna().unique().tolist())
                if marca and marca != 'Todas':
                    st.dataframe(df[df['marca'] == marca], use_container_width=True)

def page_usuarios():
    st.header('👥 Gestão de Usuários (visualização)')
    if st.button('Carregar Usuários'):
        with st.spinner('Buscando usuários...'):
            ok, resp, status = api_request(ENDPOINTS['todos_usuarios'])
            if not ok:
                st.error(f'Erro ao carregar usuários: {resp}')
                st.info(build_url(ENDPOINTS['todos_usuarios']))
                return
            data = normalize_response(resp)
            df = to_dataframe(data)
            if df.empty:
                st.info('Nenhum usuário retornado')
                return
            st.dataframe(df, use_container_width=True)

def page_unidades():
    st.header('🏥 Unidades de Saúde')
    if st.button('Carregar Unidades'):
        with st.spinner('Buscando unidades...'):
            ok, resp, status = api_request(ENDPOINTS['unidades_saude'])
            if not ok:
                st.error(f'Erro ao carregar unidades: {resp}')
                st.info(build_url(ENDPOINTS['unidades_saude']))
                return
            data = normalize_response(resp)
            df = to_dataframe(data)
            if df.empty:
                st.info('Nenhuma unidade retornada')
                return
            st.dataframe(df, use_container_width=True)

def page_manutencoes():
    st.header('🔧 Manutenções')
    if st.button('Carregar Manutenções'):
        with st.spinner('Buscando manutenções...'):
            ok, resp, status = api_request(ENDPOINTS['manutencoes'])
            if not ok:
                st.error(f'Erro ao carregar manutenções: {resp}')
                st.info(build_url(ENDPOINTS['manutencoes']))
                return
            data = normalize_response(resp)
            df = to_dataframe(data)
            if df.empty:
                st.info('Nenhuma manutenção retornada')
                return
            st.dataframe(df, use_container_width=True)

def page_garantias():
    st.header('🛡️ Garantias')
    if st.button('Carregar Garantias'):
        with st.spinner('Buscando garantias...'):
            ok, resp, status = api_request(ENDPOINTS['garantias'])
            if not ok:
                st.error(f'Erro ao carregar garantias: {resp}')
                st.info(build_url(ENDPOINTS['garantias']))
                return
            data = normalize_response(resp)
            df = to_dataframe(data)
            if df.empty:
                st.info('Nenhuma garantia retornada')
                return
            st.dataframe(df, use_container_width=True)

def page_diagnostico():
    st.header('🔍 Diagnóstico')
    st.write('Executa testes nos endpoints públicos e mostra amostras de resposta sem lançar exceções.')
    endpoints = list(ENDPOINTS.values())
    if st.button('Testar todos endpoints'):
        results = []
        for ep in endpoints:
            start = time.time()
            ok, resp, status = api_request(ep)
            elapsed = int((time.time() - start) * 1000)
            sample = normalize_response(resp) if ok else str(resp)[:500]
            results.append({'endpoint': build_url(ep), 'ok': ok, 'status': status, 'time_ms': elapsed, 'sample': sample})
        for r in results:
            st.write('---')
            if r['ok']:
                st.success(f"{r['endpoint']} — {r['status']} — {r['time_ms']} ms")
                try:
                    st.json(r['sample'])
                except Exception:
                    st.write(r['sample'])
            else:
                st.error(f"{r['endpoint']} — falha — {r['sample']}")

# --- Roteamento principal ---
st.sidebar.markdown('---')
page = st.sidebar.radio('Navegação', ['Dashboard', 'Equipamentos', 'Usuários', 'Unidades', 'Manutenções', 'Garantias', 'Diagnóstico'])
if page == 'Dashboard':
    page_dashboard()
elif page == 'Equipamentos':
    page_equipamentos()
elif page == 'Usuários':
    page_usuarios()
elif page == 'Unidades':
    page_unidades()
elif page == 'Manutenções':
    page_manutencoes()
elif page == 'Garantias':
    page_garantias()
else:
    page_diagnostico()

# --- Footer / instruções ---
st.markdown('---')
st.write('Frontend seguro baseado em frontend.py — carrega somente dados públicos e trata erros ao mostrar os dados.')
