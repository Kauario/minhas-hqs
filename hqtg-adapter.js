/* Adaptador do Telegram para o app Minhas HQs.
   O app só conversa com window.HQTG. Aqui entra a biblioteca de cliente do Telegram
   (por exemplo GramJS ou mtcute), instalada pelo npm no projeto do Capacitor e empacotada.
   NADA abaixo está implementado: cada função precisa ser preenchida com a biblioteca escolhida.

   SEGURANÇA
   - A sessão do Telegram dá acesso total à conta. Guarde-a em armazenamento seguro do Android
     (plugin de secure storage), nunca em localStorage, e nunca a exiba nem a envie para fora.
   - api_id e api_hash também devem ficar nesse armazenamento seguro.
   - Baixe um arquivo por vez. O app já espera um pouco entre arquivos.

   CONTRATO (todas as funções são assíncronas)
   state()               -> { loggedIn: boolean, hasCreds: boolean }
   init({apiId, apiHash})-> guarda as credenciais e cria o cliente
   sendCode(telefone)    -> pede o código ao Telegram
   signIn(codigo)        -> { needPassword: boolean }   (true se a conta tem verificação em duas etapas)
   checkPassword(senha)  -> conclui o login com a senha
   signOut()             -> encerra a sessão e apaga o que foi guardado
   download(ref, opts)   -> { blob: Blob, name: string }
       ref  = { priv: boolean, chat: string, id: number }
              priv=false: chat é o @usuário do canal/grupo público (t.me/canal/123)
              priv=true : chat é o id numérico de um canal/grupo privado (t.me/c/123456/78)
       opts.check({name,size}) -> chame ANTES de baixar; ele lança erro se não for CBZ/CBR
       opts.onProgress(baixado, total) -> chame durante o download
*/
(function () {
  var NI = function () { throw new Error('adaptador do Telegram ainda não implementado'); };
  window.HQTG = {
    state: async function () { return { loggedIn: false, hasCreds: false }; },
    init: async function (c) { NI(); },
    sendCode: async function (tel) { NI(); },
    signIn: async function (cod) { NI(); },
    checkPassword: async function (senha) { NI(); },
    signOut: async function () { NI(); },
    download: async function (ref, opts) { NI(); }
  };
})();
