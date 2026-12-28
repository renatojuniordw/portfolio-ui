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
          <strong className="text-text">Busca.</strong> O termo digitado é enviado ao hub de conhecimento, junto com o
          endereço IP do visitante, só para limitar o uso.
        </li>
        <li>
          <strong className="text-text">Google Analytics.</strong> Mede visitas e só é ativado se você aceitar o aviso.
          Você pode mudar de ideia limpando os dados do site no navegador.
        </li>
      </ul>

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
