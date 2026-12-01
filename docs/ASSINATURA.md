# Assinatura digital (SignPath Foundation)

> English summary at the end.

O Exile Toolbox usa (ou vai usar, depois da aprovação) a assinatura gratuita do **SignPath Foundation** para
projetos open source. O certificado é emitido em nome do SignPath Foundation, não do autor, e os EXEs são
compilados e assinados no GitHub Actions a partir do código público.

## Como funciona

O workflow [`.github/workflows/sign.yml`](../.github/workflows/sign.yml) (Actions → **Signed build** → Run workflow):

1. compila o app (`npm run dist:teste`), roda os testes e a checagem de privacidade;
2. envia o EXE do app ao SignPath. **Você aprova o pedido no site do SignPath**;
3. monta o instalador de novo com o EXE já assinado. O instalador leva o EXE dentro, então assim o app
   instalado também fica assinado;
4. envia o instalador ao SignPath. **Você aprova o segundo pedido**;
5. confere as duas assinaturas e guarda o artefato **exile-toolbox-signed** com
   `Exile-Toolbox-<versão>-portatil.exe` e `Exile-Toolbox-<versão>-instalador.exe`.

Depois, para publicar a release com os arquivos assinados:

```powershell
.\scripts\publish-release.ps1 -Tag vX.Y.Z -NotesFile docs\releases\vX.Y.Z.md -SignedDir <pasta do artefato> -DryRun
.\scripts\publish-release.ps1 -Tag vX.Y.Z -NotesFile docs\releases\vX.Y.Z.md -SignedDir <pasta do artefato>
```

O script recusa publicar se algum dos dois arquivos não tiver assinatura válida.

## Cadastro (uma vez só)

1. **Pedir a assinatura gratuita** em <https://signpath.org/apply>. O projeto precisa cumprir as condições do
   SignPath Foundation (<https://signpath.org/terms>). Resumo do que já está atendido:
   - licença open source aprovada pela OSI (MIT), sem partes fechadas;
   - já tem versão publicada (v0.1.0) e as funções estão descritas no README e nas notas da release;
   - build no GitHub Actions, em runners do GitHub;
   - o instalador tem desinstalador;
   - o README tem a seção **Code signing policy** com os papéis do time e a nota de privacidade.
2. **Ligar a autenticação em dois fatores (MFA)** na sua conta do GitHub e na do SignPath (exigência deles).
3. Quando aprovarem, no site do SignPath:
   - adicionar o *trusted build system* **GitHub.com** à organização e ligá-lo ao projeto;
   - cadastrar a configuração de artefato com o conteúdo de
     [`.signpath/artifact-configurations/default.xml`](../.signpath/artifact-configurations/default.xml)
     (ela confere nome "Exile Toolbox" e a versão do produto);
   - anotar o **id da organização**, o **slug do projeto** e o **slug da política de assinatura**;
   - criar um **token de API** para um usuário com permissão de *submitter*.
4. No GitHub, em **Settings → Secrets and variables → Actions**:
   - *Secret* `SIGNPATH_API_TOKEN`: o token de API;
   - *Variables* `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG` e `SIGNPATH_SIGNING_POLICY`.
5. Rodar o workflow **Signed build** e aprovar os dois pedidos no SignPath.
6. Quando a primeira versão assinada sair, tirar a linha "Situação: pedido em análise" do README.

## Por que dois pedidos

O instalador NSIS carrega o EXE do app dentro dele. Se só o instalador fosse assinado, o programa instalado
ficaria sem assinatura. Por isso o EXE é assinado primeiro e o instalador é montado depois com ele
(`tauri bundle` não altera o EXE já assinado: isso foi testado com um certificado de teste).

## O que a assinatura muda

- O aviso do Windows passa a mostrar quem publicou em vez de "Editor desconhecido".
- Qualquer alteração no arquivo quebra a assinatura.
- O SmartScreen **não some na hora**: ele depende da reputação, que cresce com os downloads.

---

## English summary

Exile Toolbox uses free open-source code signing from **SignPath Foundation**. The `Signed build` workflow
builds on GitHub-hosted runners, sends the app EXE to SignPath (manual approval), rebuilds the NSIS installer
with the signed EXE, sends the installer to SignPath (manual approval), verifies both signatures and stores the
`exile-toolbox-signed` artifact. Publish with `scripts/publish-release.ps1 -SignedDir <folder>`.
Setup: apply at signpath.org, enable MFA, add the GitHub.com trusted build system, store the artifact
configuration from `.signpath/artifact-configurations/default.xml`, then set the `SIGNPATH_API_TOKEN` secret and
the `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG` and `SIGNPATH_SIGNING_POLICY` variables in GitHub.
