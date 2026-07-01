# Bolso Seguro — Front-end + Back-end integrados

Este pacote contém os dois projetos prontos para rodar juntos:

```
BolsoSeguroFrontEnd-main/                 -> App Expo / React Native
ProjetoIntegradorIVManhaBolsoSeguro-main/ -> API Spring Boot
```

## O que foi ajustado para integrar os dois

1. **CORS no back-end** (`config/CorsConfig.java` — novo arquivo)
   O back-end não tinha nenhuma configuração de CORS. Sem isso, o navegador
   (Expo Web) ou o runtime do React Native bloqueiam as chamadas para a API
   mesmo com tudo certo nas rotas. Foi adicionada uma configuração liberando
   `/api/**` para qualquer origem (recomendado apenas para desenvolvimento;
   em produção, restrinja `allowedOriginPatterns` à URL real do app).

2. **URL da API configurável** (`src/services/api.js`)
   O `BASE_URL` estava fixo em `http://192.168.56.1:8080/api`, um IP
   específico de uma máquina (rede VirtualBox host-only). Troquei por um
   placeholder `SEU_IP_AQUI` com instruções no comentário do arquivo —
   veja a seção "Como rodar" abaixo para descobrir o IP correto no seu
   ambiente.

3. **Bug de sincronização de estado** (`src/screens/HomeScreen.js`)
   A `HomeScreen` carregava as gestões em um `useState` local, mas a tela
   de `Perfil` lê os dados de um `GestoesContext` (Context API) que nunca
   era atualizado. Resultado: a aba Perfil sempre mostrava "0 gestões",
   mesmo com dados reais no banco. Agora a `HomeScreen` usa o mesmo
   Context, então as duas telas ficam sincronizadas.

## Como rodar os dois juntos

### 1. Banco de dados
O `application.properties` do back-end aponta para um MySQL remoto da
Senac (`edumysql.acesso.rj.senac.br`). Se você for usar esse mesmo banco,
nada a fazer. Se for usar um banco próprio, ajuste:

```
spring.datasource.url=jdbc:mysql://SEU_HOST/SEU_BANCO
spring.datasource.username=...
spring.datasource.password=...
```

### 2. Subir o back-end
```bash
cd ProjetoIntegradorIVManhaBolsoSeguro-main
./mvnw spring-boot:run
```
A API sobe em `http://localhost:8080/api`.

### 3. Descobrir o IP da sua máquina (para o celular/emulador acessar)
- **Windows:** `ipconfig` → "Endereço IPv4"
- **Mac/Linux:** `ifconfig` ou `ip a` → endereço da sua rede Wi-Fi/Ethernet
- **Emulador Android:** use `10.0.2.2` no lugar do IP da máquina
- **Expo Web rodando no mesmo PC do back-end:** pode usar `localhost`

Edite `src/services/api.js` no front-end e troque:
```js
const BASE_URL = 'http://SEU_IP_AQUI:8080/api';
```
pelo IP encontrado, ex: `http://192.168.0.15:8080/api`.

> Importante: o celular/emulador precisa estar na **mesma rede** que o
> computador rodando o back-end.

### 4. Subir o front-end
```bash
cd BolsoSeguroFrontEnd-main
npm install
npm start
```
Escolha rodar no navegador (`w`), Android (`a`) ou escaneie o QR Code com
o app Expo Go.

## Observações sobre o fluxo atual

- As telas de **Login** e **Cadastro** ainda são apenas visuais — não
  chamam a API (`UsuarioController` existe no back-end, mas o front não
  está consumindo `/api/usuario` ainda). O app sempre usa o usuário de
  teste fixo `ID 1` (constante `USUARIO_TESTE_ID` em `api.js`) para criar
  gestões.
- Da mesma forma, toda gestão criada usa a categoria padrão `ID 1`
  (`CATEGORIA_PADRAO_ID`). Se essa categoria não existir no banco, a
  criação de gastos falha.
- Se quiser, posso integrar de fato o login/cadastro com
  `UsuarioController`, é só pedir.
