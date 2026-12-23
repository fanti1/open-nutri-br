# Como lançar uma versão

> Parte da documentação do [OpenNutri BR](../README.md). As decisões estão na [ADR 0018](adr/0018-versoes-e-releases.md).

As versões seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/): o terceiro número sobe em correções, o segundo em novidades e o primeiro quando algo deixa de funcionar como antes (ex.: um backup antigo que não pode mais ser restaurado). Mudança de fórmula também sobe a `version` da calculadora (regra 4 do [CONTRIBUTING](../CONTRIBUTING.md)).

O número interno do Android e do iOS sai da versão: 1.2.3 vira 10203. Por isso o segundo e o terceiro número vão até 99.

## Passo a passo

1. **Novidades**: confira os itens de "Não lançado" no [CHANGELOG.md](../CHANGELOG.md), escritos para quem usa o app. Se quiser, acrescente uma frase de resumo antes da primeira seção.
2. **Licenças e prints**, se for o caso: `node scripts/build-licenses.mjs` se as dependências mudaram; `npm run web` e, em outro terminal, `npm run prints` se a interface mudou.
3. **Fechar a versão**, em `mobile/`:
   ```
   npm run release:prepare -- 1.2.0
   ```
   Atualiza de uma vez o `app.json`, o `package.json`, o `package-lock.json`, o CHANGELOG (data e links), o CITATION.cff e a tela Novidades. Um teste falha se algum deles divergir.
4. **Commit na `main`**, e espere o CI ficar verde:
   ```
   git commit -am "Versão 1.2.0"
   git push origin main
   ```
5. **Tag**, que publica a versão:
   ```
   git tag -a v1.2.0 -m "OpenNutri BR 1.2.0"
   git push origin v1.2.0
   ```

O push da tag dispara o workflow [Release](../.github/workflows/release.yml), que:

1. confere que a tag bate com o `app.json`, que o commit está na `main` e que a chave está cadastrada;
2. roda as mesmas verificações do CI (testes do app, tipos, lint, ponta a ponta e backend);
3. compila o APK assinado e confere o arquivo pronto (`scripts/verify-apk.mjs`): versão, certificado, backup automático desligado;
4. registra o atestado de origem e cria a GitHub Release com as notas do CHANGELOG e o `OpenNutri-BR-1.2.0.apk`.

O link "Baixar" e os selos do README apontam para a última release e se atualizam sozinhos.

**Testar o build sem lançar nada**: aba **Actions → Release → Run workflow**, ou `gh workflow run release.yml`. O APK sai como artefato do workflow (com a chave de debug se os secrets não estiverem cadastrados).

**Se o workflow falhar** antes de publicar, corrija, apague a tag (`git tag -d v1.2.0 && git push origin :refs/tags/v1.2.0`) e crie de novo. **Depois de publicada, uma versão não muda**: alguém já pode ter instalado. Lance a correção como a próxima (1.2.1).

## Chave de assinatura do Android (uma vez)

O Android só instala uma atualização por cima da versão anterior se as duas forem assinadas com **a mesma chave**. Por isso a chave é criada uma única vez e guardada com cuidado: perdê-la obriga quem usa o app a desinstalar (e restaurar o backup) para atualizar.

1. Gere a chave (o `keytool` vem com o JDK):
   ```
   keytool -genkeypair -v -storetype PKCS12 -keystore opennutri-release.jks \
     -alias opennutri -keyalg RSA -keysize 4096 -validity 10000
   ```
2. **Guarde o `.jks` e as senhas fora do repositório** (gerenciador de senhas e uma cópia de segurança). O `.gitignore` já ignora `*.jks`.
3. Cadastre os secrets do repositório (**Settings → Secrets and variables → Actions**) ou pelo `gh`:
   ```
   base64 -w0 opennutri-release.jks | gh secret set ANDROID_KEYSTORE_BASE64
   gh secret set ANDROID_KEYSTORE_PASSWORD
   gh secret set ANDROID_KEY_ALIAS --body opennutri
   gh secret set ANDROID_KEY_PASSWORD
   ```
   (No PowerShell, troque o primeiro comando por `[Convert]::ToBase64String([IO.File]::ReadAllBytes("opennutri-release.jks")) | gh secret set ANDROID_KEYSTORE_BASE64`.)

4. Grave a impressão digital do certificado (é pública) em `mobile/release-cert.sha256`, em minúsculas e sem `:`. O workflow recusa publicar um APK assinado com outra chave:
   ```
   keytool -list -v -keystore opennutri-release.jks -alias opennutri | grep "SHA256:" \
     | sed 's/.*SHA256: //; s/://g' | tr 'A-F' 'a-f' > mobile/release-cert.sha256
   ```

O plugin [`plugins/withReleaseSigning.js`](../mobile/plugins/withReleaseSigning.js) lê essas variáveis no build. Para gerar um APK assinado na sua máquina, exporte as mesmas variáveis (`ANDROID_KEYSTORE_FILE` com o caminho do `.jks`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) antes de `./gradlew assembleRelease`. Sem elas, o release sai com a chave de debug, que serve só para testes.

## Lojas

- **Play Store**: `eas build --profile production --platform android` gera o AAB. Na primeira publicação, a Play App Signing pode reaproveitar a mesma chave de upload acima.
- **App Store**: `eas build --profile production --platform ios` (exige conta Apple Developer, não exige Mac).

## Configuração do repositório no GitHub (uma vez)

```
gh repo edit fanti1/open-nutri-br \
  --description "App de código aberto para nutricionistas: 55 calculadoras clínicas com auditoria científica, fichas de pacientes e plano alimentar com a TACO. 100% offline, sem conta e sem rastreamento." \
  --homepage "https://github.com/fanti1/open-nutri-br/releases/latest" \
  --add-topic nutricao,nutrition,nutritionist,clinical-calculators,dietetics,taco,who-growth-standards,health,offline-first,privacy,lgpd,react-native,expo,android,laravel,open-source,brasil \
  --enable-discussions=false --enable-wiki=false
```

Também vale ligar em **Settings**: *Private vulnerability reporting* (Security), *Dependabot alerts*, e uma regra de proteção da branch `main` exigindo o CI verde. Para a prévia em redes sociais, envie uma imagem em **Settings → General → Social preview** (sugestão: o ícone com o nome sobre a cor da marca, `#0A7363`, 1280×640).
