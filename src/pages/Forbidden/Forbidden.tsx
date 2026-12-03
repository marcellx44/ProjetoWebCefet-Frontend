import { House } from 'lucide-react'
import { Link } from 'react-router'
import { Navbar } from '@/components/Navbar/Navbar'
import { Button } from '@/components/ui/button'
import Footer from '@/components/ui/footer'

export const Forbidden = () => {
    return (
        <div className="flex min-h-dvh flex-col">
            <Navbar />
            <main className="flex flex-1 items-center justify-center bg-sidebar bg-[linear-gradient(to_right,rgb(153_207_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(153_207_255/0.06)_1px,transparent_1px)] bg-size-[40px_40px] px-4 py-10">
                <div className="flex flex-col items-center gap-7 text-center">
                    <p className="font-mono text-8xl font-bold text-primary-foreground sm:text-[160px]">
                        403<span aria-hidden="true" className="text-highlight">_</span>
                    </p>
                    <h1 className="text-3xl font-semibold text-primary-foreground">Acesso negado</h1>
                    <p className="font-mono text-mono-md text-chart-3">&gt; seu perfil não tem permissão para acessar esta página</p>
                    <Button variant="highlight" nativeButton={false} render={<Link to="/" />}>
                        <House />
                        Voltar ao início
                    </Button>
                </div>
            </main>
            <Footer />
        </div>
    )
}
