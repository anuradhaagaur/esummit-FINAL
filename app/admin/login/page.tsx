import { TicketDots } from "@/components/DotTitle";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-env";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="gate">
      <div className="wrap">
        <div className="pass">
          <div className="pass-main">
            <h1>Sign <em>in</em></h1>
            <p>Manage the TAKSH events.</p>
            {SUPABASE_URL && SUPABASE_KEY ? (
              <LoginForm />
            ) : (
              <p>
                Supabase is not configured. Add the values from <code>.env.example</code>, then build the site again.
              </p>
            )}
          </div>
          <div className="pass-stub">
            <TicketDots />
            <p><b>’27</b> TAKSH<br />Organisers only</p>
          </div>
        </div>
      </div>
      <div className="scene" aria-hidden="true" />
    </div>
  );
}
