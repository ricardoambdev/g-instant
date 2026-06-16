# Publicação no Vercel e Testes

## Teste Local

### 1. Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

O servidor será iniciado em `http://localhost:3000`.

### 2. Teste pela Rede Local (Celular/Outro PC)

```bash
# Iniciar servidor exposto na rede
npm run dev:network
```

Acesse no celular (mesma rede Wi-Fi):
```
http://SEU_IP:3000
```

Para descobrir seu IP local:
- **Windows:** `ipconfig` (procure o IPv4)
- **Linux/Mac:** `ip a | grep inet`

> **Nota:** O menu de navegação no celular vira um hamburger ☰.
> O Py/ padding é ajustado automaticamente para telas menores.

> **Importante:** A câmera do celular só funciona em conexões HTTPS ou `localhost`.
> Para testar a câmera pela rede local, você precisará de um túnel HTTPS (veja abaixo).

### 3. Teste com HTTPS (Câmera pela Rede)

A API `getUserMedia` (câmera) exige HTTPS em conexões não-locais. Use **ngrok** para criar um túnel:

```bash
# Instalar ngrok: https://ngrok.com/download

# Iniciar túnel para porta 3000
ngrok http 3000
```

O ngrok fornecerá uma URL pública HTTPS (ex: `https://abc123.ngrok.io`). Acesse essa URL no celular para testar a câmera.

### 4. Build de Produção Local

```bash
# Gerar build otimizado
npm run build

# Iniciar servidor de produção
npm run start
```

---

## Publicação no Vercel (Gratuito)

### Pré-requisitos

1. Conta no [Vercel](https://vercel.com) (login com GitHub)
2. Cluster gratuito no [MongoDB Atlas](https://www.mongodb.com/atlas)
3. Repositório Git (GitHub, GitLab ou Bitbucket)

### Passo 1: Preparar o Repositório

```bash
# Iniciar git no projeto (se ainda não fez)
git init
git add .
git commit -m "Initial commit: G Instant"

# Conectar ao GitHub e enviar
git remote add origin https://github.com/seu-usuario/g-instant.git
git branch -M main
git push -u origin main
```

### Passo 2: Importar no Vercel

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Clique em **Import Git Repository**
3. Selecione o repositório `g-instant`
4. Clique em **Import**

### Passo 3: Configurar Variáveis de Ambiente

No painel do Vercel, durante a importação ou depois em **Settings > Environment Variables**:

| Nome | Valor |
|------|-------|
| `MONGODB_URI` | `mongodb+srv://usuario:senha@cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority` |

### Passo 4: Deploy

- O framework será detectado automaticamente como **Next.js**
- Clique em **Deploy**
- O Vercel executará `npm run build` e publicará o projeto

### Passo 5: Deploy Automático (CI/CD)

A cada `git push` para a branch `main`, o Vercel faz deploy automático:

```bash
git add .
git commit -m "minha alteração"
git push origin main
```

### Passo 6: Domínio Personalizado (Opcional)

Em **Settings > Domains** no painel do Vercel:
- Adicione seu domínio (ex: `ginstant.com.br`)
- Configure os registros DNS apontando para o Vercel

---

## Estrutura de Ambiente

| Ambiente | URL | Banco |
|----------|-----|-------|
| Desenvolvimento | `http://localhost:3000` | MongoDB local (ou Atlas) |
| Produção | `https://g-instant.vercel.app` | MongoDB Atlas |

> **Nota:** O Vercel Free inclui 100GB de largura de banda/mês e 600 horas de execução.
> O MongoDB Atlas M0 (free) oferece 512MB de armazenamento.

---

## Solução de Problemas

### Erro: "Please define MONGODB_URI environment variable"

**Causa:** A variável `MONGODB_URI` não está definida no Vercel.

**Solução:**
```
Vercel Dashboard > Project > Settings > Environment Variables > Adicionar MONGODB_URI
```

### Erro: "Failed to load OpenCV.js"

**Causa:** O CDN do OpenCV.js pode estar bloqueado ou a rede está lenta.

**Solução:** A página carrega o script de `https://docs.opencv.org/4.9.0/opencv.js`.
Verifique se o CDN está acessível. O download é de ~8MB na primeira visita.

### Câmera não funciona no celular

**Causa:** A `getUserMedia` requer HTTPS ou `localhost`.

**Solução:**
- Desenvolvimento: use `localhost` ou ngrok
- Produção: o Vercel fornece HTTPS automaticamente

---

## Comandos Rápidos

```bash
npm run dev          # Desenvolvimento (localhost)
npm run dev:network  # Desenvolvimento exposto na rede
npm run build        # Build de produção
npm run start        # Servir build local
npm run lint         # Verificar código
```
