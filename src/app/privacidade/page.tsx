import { ResetConsentButton } from "@/components/fx/Analytics";
import { SOCIALS } from "@/lib/constants";
import { buildMetadata } from "@/lib/seo";

export const generateMetadata = () =>
  buildMetadata({
    title: "Privacidade | Renato Bezerra",
    description: "Quais dados este site trata, para quê e como pedir a exclusão.",
    path: "/privacidade",
  });

const email = SOCIALS.personal.email;

export default function PrivacyPage() {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 pt-32 pb-24 text-text-secondary">
      <h1 className="font-display text-4xl font-bold text-text">Privacidade</h1>
      <p className="mt-4">
        Este é um portfólio pessoal. Ele trata poucos dados, e esta página lista quais.
      </p>

      <h2 className="mt-10 text-xl font-semibold text-text">O que o site trata</h2>
      <ul className="mt-3 list-disc space-y-3 pl-6">
        <li>
          <strong className="text-text">Busca.</strong> O termo digitado é enviado ao hub de conhecimento, junto com o
          endereço IP do visitante, só para limitar o uso.
        </li>
        <li>
          <strong className="text-text">Chat com o Tinho.</strong> As perguntas, o histórico recente da conversa, a página aberta e o
          seu endereço IP (para limitar o uso) são enviados ao hub de conhecimento, que usa a OpenAI para gerar a
          resposta e registra pergunta e resposta para acompanhar qualidade e custo. A conversa fica guardada no seu
          navegador durante a sessão. Não informe dados pessoais no chat.
        </li>
        <li>
          <strong className="text-text">Google Analytics.</strong> Mede visitas (páginas vistas, origem, tipo de
          dispositivo) e só é ativado se você aceitar o aviso. Depois do aceite, o Google grava cookies no seu
          navegador e recebe esses dados de uso.
        </li>
        <li>
          <strong className="text-text">Preferências no navegador.</strong> O site guarda neste navegador, no
          armazenamento local, a sua escolha sobre analytics e o tema (claro ou escuro). Esses dados não saem do
          seu aparelho.
        </li>
        <li>
          <strong className="text-text">Contato.</strong> O site não tem formulário de contato. Se você me escrever por e-mail ou
          WhatsApp, recebo o que você enviar por esses serviços, que têm suas próprias políticas.
        </li>
      </ul>

      <h2 className="mt-10 text-xl font-semibold text-text">O que o site não faz</h2>
      <p className="mt-3">
        Não há cadastro, login nem anúncios. Os dados públicos do GitHub exibidos na página inicial são buscados
        pelo servidor, sem enviar nada sobre você.
      </p>

      <h2 className="mt-10 text-xl font-semibold text-text">Sua escolha sobre analytics</h2>
      <p className="mt-3">Você pode aceitar, recusar ou mudar de ideia quando quiser.</p>
      <div className="mt-4">
        <ResetConsentButton />
      </div>

      <h2 className="mt-10 text-xl font-semibold text-text">Seus direitos</h2>
      <p className="mt-3">
        Para pedir acesso, correção ou exclusão de qualquer dado seu, escreva para{" "}
        <a href={`mailto:${email}`} className="underline underline-offset-2 hover:text-text">
          {email}
        </a>
        .
      </p>
    </div>
  );
}
