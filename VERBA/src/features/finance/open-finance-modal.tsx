import { useState } from "react";
import { Loader2, CheckCircle2, ShieldCheck, AlertCircle } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getPluggyConnectToken, syncPluggyItem } from "@/lib/pluggy.functions";
import { useFinance } from "./provider";

type PluggyConnectInstance = {
  init: () => Promise<void>;
  destroy?: () => void;
};

type PluggyConnectCtor = new (opts: {
  connectToken: string;
  includeSandbox?: boolean;
  onSuccess: (d: { item: { id: string } }) => void;
  onError?: (e: unknown) => void;
  onClose?: () => void;
}) => PluggyConnectInstance;

const SCRIPT = "https://cdn.pluggy.ai/pluggy-connect/latest/pluggy-connect.js";

function loadPluggy(): Promise<PluggyConnectCtor> {
  const w = window as unknown as { PluggyConnect?: PluggyConnectCtor };
  if (w.PluggyConnect) return Promise.resolve(w.PluggyConnect);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (w.PluggyConnect ? resolve(w.PluggyConnect) : reject(new Error("Widget indisponível")));
    s.onerror = () => reject(new Error("Falha ao carregar o widget"));
    document.head.appendChild(s);
  });
}

export function OpenFinanceModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { reload } = useFinance();
  const getToken = useServerFn(getPluggyConnectToken);
  const sync = useServerFn(syncPluggyItem);
  const [step, setStep] = useState<"intro" | "loading" | "syncing" | "done" | "error">("intro");
  const [result, setResult] = useState<{ bankName: string; imported: number; skipped: number; importedInvestments: number; investmentError: boolean } | null>(null);

  const start = async () => {
    setStep("loading");
    try {
      const [{ token }, PluggyConnect] = await Promise.all([getToken(), loadPluggy()]);
      onOpenChange(false);

      let widget: PluggyConnectInstance | null = null;
      widget = new PluggyConnect({
        connectToken: token,
        includeSandbox: true,
        onSuccess: async ({ item }) => {
          onOpenChange(true);
          setStep("syncing");
          try {
            const r = await sync({ data: { itemId: item.id } });
            setResult(r);
            await reload();
            setStep("done");
          } catch {
            setStep("error");
          }
        },
        onError: () => {
          onOpenChange(true);
          setStep("error");
        },
        onClose: () => {
          try {
            widget?.destroy?.();
          } catch {}
          document
            .querySelectorAll('[id*="_modal"], [id*="PluggyConnect"], pluggy-connect-widget')
            .forEach((el) => el.remove());
          document.body.classList.remove(
            ...Array.from(document.body.classList).filter((c) => c.includes("has-modal-visible")),
          );
          onOpenChange(false);
          setStep("intro");
        },
      });

      await widget.init();
    } catch {
      onOpenChange(true);
      setStep("error");
    }
  };

  const close = (v: boolean) => {
    onOpenChange(v);
    if (!v && step !== "loading" && step !== "syncing") setStep("intro");
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Conectar banco · Open Finance</DialogTitle>
          <DialogDescription>Conexão real via Pluggy, instituição autorizada pelo Banco Central.</DialogDescription>
        </DialogHeader>

        {step === "intro" && (
          <div className="grid gap-3 text-sm">
            <p className="font-medium">Como funciona, em 3 passos:</p>
            <ol className="grid gap-2">
              <li className="rounded-md border p-3">
                <b>1. Escolha a instituição</b>
                <br />
                <span className="text-muted-foreground">
                  Selecione seu banco real ou o <b>Pluggy Bank</b> (banco de testes).
                </span>
              </li>
              <li className="rounded-md border p-3">
                <b>2. Autorize com segurança</b>
                <br />
                <span className="text-muted-foreground">
                  Você entra com seus dados na tela oficial. Sua senha nunca passa pelo VERBA.
                </span>
              </li>
              <li className="rounded-md border p-3">
                <b>3. Pronto!</b>
                <br />
                <span className="text-muted-foreground">
                  As movimentações entram no extrato com a etiqueta do banco.
                </span>
              </li>
            </ol>
            <div className="rounded-md bg-muted p-3 text-muted-foreground">
              <b>Dica para demonstração:</b> busque por “Pluggy Bank” e use usuário <b>user-ok</b> e senha{" "}
              <b>password-ok</b> para testar sem dados pessoais.
            </div>
            <p className="flex items-center gap-2 text-muted-foreground">
              <ShieldCheck size={14} />
              Conexão protegida e regulada pelo Banco Central.
            </p>
            <div className="flex justify-end">
              <Button onClick={start}>Continuar</Button>
            </div>
          </div>
        )}

        {step === "loading" && (
          <p className="flex items-center gap-2 py-6 justify-center">
            <Loader2 className="animate-spin" />
            Abrindo conexão segura...
          </p>
        )}

        {step === "syncing" && (
          <p className="flex items-center gap-2 py-6 justify-center">
            <Loader2 className="animate-spin" />
            Importando suas transações...
          </p>
        )}

        {step === "done" && result && (
          <div className="grid gap-3 text-center py-4">
            <CheckCircle2 className="mx-auto text-income" size={36} />
            <p>
              {result.bankName} conectado! {result.imported} {result.imported === 1 ? 'nova transação importada' : 'novas transações importadas'} e {result.importedInvestments} {result.importedInvestments === 1 ? 'investimento sincronizado' : 'investimentos sincronizados'}.
              {result.skipped > 0 && <span className="block text-sm text-muted-foreground">{result.skipped} duplicada{result.skipped === 1 ? '' : 's'} ignorada{result.skipped === 1 ? '' : 's'}.</span>}
              {result.investmentError && <span className="block text-sm text-muted-foreground">As movimentações foram importadas, mas esta instituição não disponibilizou os investimentos agora.</span>}
            </p>
            <Button onClick={() => close(false)}>Concluir</Button>
          </div>
        )}

        {step === "error" && (
          <div className="grid gap-3 text-center py-4">
            <AlertCircle className="mx-auto text-expense" size={36} />
            <p>Não foi possível concluir a conexão.</p>
            <p className="text-sm text-muted-foreground">
              Verifique se sua conta na Pluggy está ativa (e-mail confirmado e aplicação habilitada) ou tente com o
              banco de testes Pluggy Bank.
            </p>
            <Button onClick={() => setStep("intro")}>Tentar de novo</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
