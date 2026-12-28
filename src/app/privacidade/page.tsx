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
        Este é um portfólio pessoal. Ele trata poucos dados, e esta página lista quais. Rascunho sujeito a revisão do responsável.
      </p>

      <h2 className="mt-10 text-xl font-semibold text-text">O que o site trata</h2>
      <ul className="mt-3 list-disc space-y-3 pl-6">
        <li>
          <strong className="text-text">Chat (Tinho).</strong> A pergunta e o histórico da conversa vão ao servidor do site
          e são repassados ao hub que gera a resposta com IA. O histórico também fica no sessionStorage do seu navegador
          até você fechar a aba. Não escreva dados pessoais no chat.
        </li>
        <li>
          <strong className="text-text">Ideias de projeto.</strong> O texto enviado no formulário de contato vai ao hub e
          é usado para avaliar projetos. O formulário não pede nome, e-mail nem telefone.
        </li>
        <li>
          <strong className="text-text">Endereço IP.</strong> O IP do visitante é repassado ao hub só para limitar o uso do
          chat, da busca e do formulário.
        </li>
        <li>
          <strong className="text-text">Google Analytics.</strong> Mede visitas e só é ativado se você aceitar o aviso.
          Você pode mudar de ideia limpando os dados do site no navegador.
        </li>
      </ul>

      <h2 className="mt-10 text-xl font-semibold text-text">Seus direitos</h2>
      <p className="mt-3">
        Para pedir acesso, correção ou exclusão do que você enviou, escreva para{" "}
        <a href={`mailto:${email}`} className="underline underline-offset-2 hover:text-text">
          {email}
        </a>
        . Como o formulário e o chat não identificam quem escreveu, indique o texto e a data aproximada.
      </p>
    </div>
  );
}
