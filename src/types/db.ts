// Gerado via Supabase MCP (generate_typescript_types) — projeto estudo_concurso.
// Regenerar após qualquer mudança de schema.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audios: {
        Row: {
          created_at: string
          duracao_seg: number
          id: string
          materia_id: string | null
          ordem: number
          ouvido: boolean
          ouvido_em: string | null
          posicao_seg: number
          titulo: string
          url: string
          user_id: string
          vezes: number
        }
        Insert: {
          created_at?: string
          duracao_seg?: number
          id?: string
          materia_id?: string | null
          ordem?: number
          ouvido?: boolean
          ouvido_em?: string | null
          posicao_seg?: number
          titulo?: string
          url: string
          user_id?: string
          vezes?: number
        }
        Update: {
          created_at?: string
          duracao_seg?: number
          id?: string
          materia_id?: string | null
          ordem?: number
          ouvido?: boolean
          ouvido_em?: string | null
          posicao_seg?: number
          titulo?: string
          url?: string
          user_id?: string
          vezes?: number
        }
        Relationships: [
          {
            foreignKeyName: "audios_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      audio_grupos: {
        Row: {
          aberto: boolean
          created_at: string
          id: string
          materia_id: string | null
          ordem: number
          user_id: string
        }
        Insert: {
          aberto?: boolean
          created_at?: string
          id?: string
          materia_id?: string | null
          ordem?: number
          user_id?: string
        }
        Update: {
          aberto?: boolean
          created_at?: string
          id?: string
          materia_id?: string | null
          ordem?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audio_grupos_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      audios_do_dia: {
        Row: {
          arquivo: string | null
          created_at: string
          data: string
          duracao: number
          id: string
          ouvido_em: string | null
          partes: Json
          posicao: number
          roteiro: Json
          user_id: string
          voz: string
        }
        Insert: {
          arquivo?: string | null
          created_at?: string
          data: string
          duracao?: number
          id?: string
          ouvido_em?: string | null
          partes?: Json
          posicao?: number
          roteiro?: Json
          user_id?: string
          voz?: string
        }
        Update: {
          arquivo?: string | null
          created_at?: string
          data?: string
          duracao?: number
          id?: string
          ouvido_em?: string | null
          partes?: Json
          posicao?: number
          roteiro?: Json
          user_id?: string
          voz?: string
        }
        Relationships: []
      }
      aulas: {
        Row: {
          concluida: boolean
          concluida_em: string | null
          created_at: string
          id: string
          materia_id: string | null
          ordem: number
          parei_seg: number
          titulo: string
          url: string
          user_id: string
        }
        Insert: {
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          id?: string
          materia_id?: string | null
          ordem?: number
          parei_seg?: number
          titulo?: string
          url: string
          user_id?: string
        }
        Update: {
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          id?: string
          materia_id?: string | null
          ordem?: number
          parei_seg?: number
          titulo?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "aulas_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      baterias: {
        Row: {
          created_at: string
          id: string
          lei_bloco_id: string | null
          nome: string
          origem: string | null
          tipo: "bateria" | "simulado"
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          lei_bloco_id?: string | null
          nome: string
          origem?: string | null
          tipo?: "bateria" | "simulado"
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          lei_bloco_id?: string | null
          nome?: string
          origem?: string | null
          tipo?: "bateria" | "simulado"
          user_id?: string
        }
        Relationships: []
      }
      blocos_dia: {
        Row: {
          concluido: boolean
          concluido_at: string | null
          concurso_id: string | null
          created_at: string
          data: string
          duracao_min: number
          id: string
          materia_id: string | null
          ordem: number
          origem: string
          titulo: string
          user_id: string
        }
        Insert: {
          concluido?: boolean
          concluido_at?: string | null
          concurso_id?: string | null
          created_at?: string
          data: string
          duracao_min?: number
          id?: string
          materia_id?: string | null
          ordem?: number
          origem?: string
          titulo: string
          user_id?: string
        }
        Update: {
          concluido?: boolean
          concluido_at?: string | null
          concurso_id?: string | null
          created_at?: string
          data?: string
          duracao_min?: number
          id?: string
          materia_id?: string | null
          ordem?: number
          origem?: string
          titulo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocos_dia_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocos_dia_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      caderno_audios: {
        Row: {
          arquivo: string
          atualizado_em: string
          aula: Json | null
          caderno_id: string
          duracao: number
          pagina: number
          roteiro: string
          trechos: Json
          user_id: string
          voz: string
        }
        Insert: {
          arquivo: string
          atualizado_em?: string
          aula?: Json | null
          caderno_id: string
          duracao?: number
          pagina: number
          roteiro?: string
          trechos?: Json
          user_id?: string
          voz?: string
        }
        Update: {
          arquivo?: string
          atualizado_em?: string
          aula?: Json | null
          caderno_id?: string
          duracao?: number
          pagina?: number
          roteiro?: string
          trechos?: Json
          user_id?: string
          voz?: string
        }
        Relationships: [
          {
            foreignKeyName: "caderno_audios_caderno_id_fkey"
            columns: ["caderno_id"]
            isOneToOne: false
            referencedRelation: "cadernos"
            referencedColumns: ["id"]
          },
        ]
      }
      caderno_conteudos: {
        Row: {
          atualizado_em: string
          aula: Json | null
          caderno_id: string
          html: string
          partes: Json
          questoes: Json
          user_id: string
          versao: string
        }
        Insert: {
          atualizado_em?: string
          aula?: Json | null
          caderno_id: string
          html: string
          partes?: Json
          questoes?: Json
          user_id?: string
          versao?: string
        }
        Update: {
          atualizado_em?: string
          aula?: Json | null
          caderno_id?: string
          html?: string
          partes?: Json
          questoes?: Json
          user_id?: string
          versao?: string
        }
        Relationships: [
          {
            foreignKeyName: "caderno_conteudos_caderno_id_fkey"
            columns: ["caderno_id"]
            isOneToOne: true
            referencedRelation: "cadernos"
            referencedColumns: ["id"]
          },
        ]
      }
      caderno_grifos: {
        Row: {
          caderno_id: string
          cor: string
          created_at: string
          fim_b: number
          fim_o: number
          id: string
          ini_b: number
          ini_o: number
          nota: string
          texto: string
          user_id: string
        }
        Insert: {
          caderno_id: string
          cor?: string
          created_at?: string
          fim_b: number
          fim_o: number
          id?: string
          ini_b: number
          ini_o: number
          nota?: string
          texto?: string
          user_id?: string
        }
        Update: {
          caderno_id?: string
          cor?: string
          created_at?: string
          fim_b?: number
          fim_o?: number
          id?: string
          ini_b?: number
          ini_o?: number
          nota?: string
          texto?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "caderno_grifos_caderno_id_fkey"
            columns: ["caderno_id"]
            isOneToOne: false
            referencedRelation: "cadernos"
            referencedColumns: ["id"]
          },
        ]
      }
      caderno_respostas: {
        Row: {
          atualizado_em: string
          caderno_id: string
          certa: boolean | null
          letra: string | null
          questao: string
          respondida_em: string | null
          riscadas: string[]
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          caderno_id: string
          certa?: boolean | null
          letra?: string | null
          questao: string
          respondida_em?: string | null
          riscadas?: string[]
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          caderno_id?: string
          certa?: boolean | null
          letra?: string | null
          questao?: string
          respondida_em?: string | null
          riscadas?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "caderno_respostas_caderno_id_fkey"
            columns: ["caderno_id"]
            isOneToOne: false
            referencedRelation: "cadernos"
            referencedColumns: ["id"]
          },
        ]
      }
      caderno_riscos: {
        Row: {
          bloco: number
          caderno_id: string
          created_at: string
          dados: Json
          id: string
          trecho: string
          user_id: string
        }
        Insert: {
          bloco: number
          caderno_id: string
          created_at?: string
          dados: Json
          id?: string
          trecho?: string
          user_id?: string
        }
        Update: {
          bloco?: number
          caderno_id?: string
          created_at?: string
          dados?: Json
          id?: string
          trecho?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "caderno_riscos_caderno_id_fkey"
            columns: ["caderno_id"]
            isOneToOne: false
            referencedRelation: "cadernos"
            referencedColumns: ["id"]
          },
        ]
      }
      cadernos: {
        Row: {
          atualizado_em: string
          capitulos: Json
          concurso_id: string | null
          created_at: string
          id: string
          leitura_em: string | null
          leitura_pagina: number | null
          materia_id: string | null
          observacao: string
          ordem: number
          pagina_atual: number
          titulo: string
          total_paginas: number
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          capitulos?: Json
          concurso_id?: string | null
          created_at?: string
          id?: string
          leitura_em?: string | null
          leitura_pagina?: number | null
          materia_id?: string | null
          observacao?: string
          ordem?: number
          pagina_atual?: number
          titulo?: string
          total_paginas: number
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          capitulos?: Json
          concurso_id?: string | null
          created_at?: string
          id?: string
          leitura_em?: string | null
          leitura_pagina?: number | null
          materia_id?: string | null
          observacao?: string
          ordem?: number
          pagina_atual?: number
          titulo?: string
          total_paginas?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cadernos_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cadernos_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      ciclo_itens: {
        Row: {
          adiado_em: string | null
          concluido: boolean
          concluido_at: string | null
          concurso_id: string
          created_at: string
          id: string
          materia_id: string
          ordem: number
          user_id: string
          voltas: number
        }
        Insert: {
          adiado_em?: string | null
          concluido?: boolean
          concluido_at?: string | null
          concurso_id: string
          created_at?: string
          id?: string
          materia_id: string
          ordem?: number
          user_id?: string
          voltas?: number
        }
        Update: {
          adiado_em?: string | null
          concluido?: boolean
          concluido_at?: string | null
          concurso_id?: string
          created_at?: string
          id?: string
          materia_id?: string
          ordem?: number
          user_id?: string
          voltas?: number
        }
        Relationships: [
          {
            foreignKeyName: "ciclo_itens_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ciclo_itens_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      concurso_materias: {
        Row: {
          area: string
          concurso_id: string
          created_at: string
          id: string
          materia_id: string
          horas_alvo: number
          meta: number | null
          ordem: number
          peso_questoes: number | null
          riscada: boolean
          topicos_incluidos: string[] | null
          topicos_riscados: string[]
          proximo_estudo: string
          observacoes_estudo: string
          user_id: string
        }
        Insert: {
          area?: string
          concurso_id: string
          created_at?: string
          id?: string
          materia_id: string
          horas_alvo?: number
          meta?: number | null
          ordem?: number
          peso_questoes?: number | null
          riscada?: boolean
          topicos_incluidos?: string[] | null
          topicos_riscados?: string[]
          proximo_estudo?: string
          observacoes_estudo?: string
          user_id?: string
        }
        Update: {
          area?: string
          concurso_id?: string
          created_at?: string
          id?: string
          materia_id?: string
          horas_alvo?: number
          meta?: number | null
          ordem?: number
          peso_questoes?: number | null
          riscada?: boolean
          topicos_incluidos?: string[] | null
          topicos_riscados?: string[]
          proximo_estudo?: string
          observacoes_estudo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "concurso_materias_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "concurso_materias_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      concursos: {
        Row: {
          banca: string | null
          ciclo_fila: Json
          ciclo_volta: number
          ciclo_plano_inicio: string | null
          ciclo_plano_ordem: string[] | null
          questoes_filtro_padrao: Json | null
          cor: string
          created_at: string
          data_prova: string | null
          duracao_prova: string | null
          estrutura: Json
          horas_conteudo: number
          horas_revisao: number
          horas_revisao_feita: number
          icone: string
          id: string
          nome: string
          nome_curto: string | null
          nota_data: string | null
          ordem: number
          orgao: string | null
          sistema_horas: boolean
          slug: string
          somente_nucleo: boolean
          status: string
          user_id: string
        }
        Insert: {
          banca?: string | null
          ciclo_fila?: Json
          ciclo_volta?: number
          ciclo_plano_inicio?: string | null
          ciclo_plano_ordem?: string[] | null
          questoes_filtro_padrao?: Json | null
          cor?: string
          created_at?: string
          data_prova?: string | null
          duracao_prova?: string | null
          estrutura?: Json
          horas_conteudo?: number
          horas_revisao?: number
          horas_revisao_feita?: number
          icone?: string
          id?: string
          nome: string
          nome_curto?: string | null
          nota_data?: string | null
          ordem?: number
          orgao?: string | null
          sistema_horas?: boolean
          slug: string
          somente_nucleo?: boolean
          status?: string
          user_id?: string
        }
        Update: {
          banca?: string | null
          ciclo_fila?: Json
          ciclo_volta?: number
          ciclo_plano_inicio?: string | null
          ciclo_plano_ordem?: string[] | null
          questoes_filtro_padrao?: Json | null
          cor?: string
          created_at?: string
          data_prova?: string | null
          duracao_prova?: string | null
          estrutura?: Json
          horas_conteudo?: number
          horas_revisao?: number
          horas_revisao_feita?: number
          icone?: string
          id?: string
          nome?: string
          nome_curto?: string | null
          nota_data?: string | null
          ordem?: number
          orgao?: string | null
          sistema_horas?: boolean
          slug?: string
          somente_nucleo?: boolean
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      dias_concluidos: {
        Row: {
          created_at: string
          data: string
          horas_estudadas: number | null
          id: string
          nota: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          data: string
          horas_estudadas?: number | null
          id?: string
          nota?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: string
          horas_estudadas?: number | null
          id?: string
          nota?: string | null
          user_id?: string
        }
        Relationships: []
      }
      eventos: {
        Row: {
          concluido: boolean
          concurso_id: string | null
          created_at: string
          data: string
          descricao: string | null
          id: string
          tipo: string
          titulo: string
          user_id: string
        }
        Insert: {
          concluido?: boolean
          concurso_id?: string | null
          created_at?: string
          data: string
          descricao?: string | null
          id?: string
          tipo?: string
          titulo: string
          user_id?: string
        }
        Update: {
          concluido?: boolean
          concurso_id?: string | null
          created_at?: string
          data?: string
          descricao?: string | null
          id?: string
          tipo?: string
          titulo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
        ]
      }
      fingerbot_avulsos: {
        Row: {
          cancelado: boolean
          criado_em: string
          feito_em: string | null
          id: string
          quando: string
          rotulo: string
          user_id: string
        }
        Insert: {
          cancelado?: boolean
          criado_em?: string
          feito_em?: string | null
          id?: string
          quando: string
          rotulo?: string
          user_id?: string
        }
        Update: {
          cancelado?: boolean
          criado_em?: string
          feito_em?: string | null
          id?: string
          quando?: string
          rotulo?: string
          user_id?: string
        }
        Relationships: []
      }
      fingerbot_config: {
        Row: {
          celular_bateria: number | null
          celular_token: string | null
          celular_visto_em: string | null
          updated_at: string
          user_id: string
          webhook_url: string
        }
        Insert: {
          celular_bateria?: number | null
          celular_token?: string | null
          celular_visto_em?: string | null
          updated_at?: string
          user_id?: string
          webhook_url: string
        }
        Update: {
          celular_bateria?: number | null
          celular_token?: string | null
          celular_visto_em?: string | null
          updated_at?: string
          user_id?: string
          webhook_url?: string
        }
        Relationships: []
      }
      fingerbot_disparos: {
        Row: {
          avulso_id: string | null
          bateria: number | null
          criado_em: string
          detalhe: string
          horario_id: string | null
          id: number
          origem: string
          request_id: number | null
          resultado: string | null
          user_id: string
        }
        Insert: {
          avulso_id?: string | null
          bateria?: number | null
          criado_em?: string
          detalhe?: string
          horario_id?: string | null
          id?: never
          origem: string
          request_id?: number | null
          resultado?: string | null
          user_id: string
        }
        Update: {
          avulso_id?: string | null
          bateria?: number | null
          criado_em?: string
          detalhe?: string
          horario_id?: string | null
          id?: never
          origem?: string
          request_id?: number | null
          resultado?: string | null
          user_id?: string
        }
        Relationships: []
      }
      fingerbot_horarios: {
        Row: {
          ativo: boolean
          created_at: string
          dias: number[]
          hora: string
          id: string
          rotulo: string
          user_id: string
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          dias?: number[]
          hora: string
          id?: string
          rotulo?: string
          user_id?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          dias?: number[]
          hora?: string
          id?: string
          rotulo?: string
          user_id?: string
        }
        Relationships: []
      }
      ferramentas: {
        Row: {
          created_at: string
          icone: string | null
          id: string
          ordem: number
          titulo: string
          url: string
          user_id: string
        }
        Insert: {
          created_at?: string
          icone?: string | null
          id?: string
          ordem?: number
          titulo: string
          url: string
          user_id?: string
        }
        Update: {
          created_at?: string
          icone?: string | null
          id?: string
          ordem?: number
          titulo?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      lei_blocos: {
        Row: {
          artigos: Json
          atualizado_em: string
          faixa: string
          fonte: string
          id: string
          incidencia: number
          indice: Json
          lei: string
          lei_desc: string
          lei_nome: string
          materia_id: string
          ordem: number
          palavras: number
          questoes: Json
          remissoes: Json
          tambem_em: string[]
          titulo: string
          user_id: string
          versao: number
        }
        Insert: {
          artigos: Json
          atualizado_em?: string
          faixa?: string
          fonte?: string
          id: string
          incidencia?: number
          indice?: Json
          lei: string
          lei_desc?: string
          lei_nome: string
          materia_id: string
          ordem?: number
          palavras?: number
          questoes?: Json
          remissoes?: Json
          tambem_em?: string[]
          titulo: string
          user_id?: string
          versao?: number
        }
        Update: {
          artigos?: Json
          atualizado_em?: string
          faixa?: string
          fonte?: string
          id?: string
          incidencia?: number
          indice?: Json
          lei?: string
          lei_desc?: string
          lei_nome?: string
          materia_id?: string
          ordem?: number
          palavras?: number
          questoes?: Json
          remissoes?: Json
          tambem_em?: string[]
          titulo?: string
          user_id?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "lei_blocos_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      lei_audios: {
        Row: {
          arquivo: string
          assinatura: string
          atualizado_em: string
          bloco_id: string
          duracao: number
          ideias: Json | null
          marcas: Json
          user_id: string
          voz: string
        }
        Insert: {
          arquivo: string
          assinatura?: string
          atualizado_em?: string
          bloco_id: string
          duracao?: number
          ideias?: Json | null
          marcas?: Json
          user_id?: string
          voz?: string
        }
        Update: {
          arquivo?: string
          assinatura?: string
          atualizado_em?: string
          bloco_id?: string
          duracao?: number
          ideias?: Json | null
          marcas?: Json
          user_id?: string
          voz?: string
        }
        Relationships: [
          {
            foreignKeyName: "lei_audios_bloco_id_fkey"
            columns: ["bloco_id"]
            isOneToOne: true
            referencedRelation: "lei_blocos"
            referencedColumns: ["id"]
          },
        ]
      }
      lei_grifos: {
        Row: {
          bloco_id: string
          cor: string
          created_at: string
          fim_b: number
          fim_o: number
          id: string
          ini_b: number
          ini_o: number
          nota: string
          texto: string
          user_id: string
        }
        Insert: {
          bloco_id: string
          cor?: string
          created_at?: string
          fim_b: number
          fim_o: number
          id?: string
          ini_b: number
          ini_o: number
          nota?: string
          texto?: string
          user_id?: string
        }
        Update: {
          bloco_id?: string
          cor?: string
          created_at?: string
          fim_b?: number
          fim_o?: number
          id?: string
          ini_b?: number
          ini_o?: number
          nota?: string
          texto?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lei_grifos_bloco_id_fkey"
            columns: ["bloco_id"]
            isOneToOne: false
            referencedRelation: "lei_blocos"
            referencedColumns: ["id"]
          },
        ]
      }
      lei_leituras: {
        Row: {
          atualizado_em: string
          bloco_id: string
          concluido_em: string | null
          lidos: string[]
          posicao: number
          user_id: string
          voltas: number
        }
        Insert: {
          atualizado_em?: string
          bloco_id: string
          concluido_em?: string | null
          lidos?: string[]
          posicao?: number
          user_id?: string
          voltas?: number
        }
        Update: {
          atualizado_em?: string
          bloco_id?: string
          concluido_em?: string | null
          lidos?: string[]
          posicao?: number
          user_id?: string
          voltas?: number
        }
        Relationships: [
          {
            foreignKeyName: "lei_leituras_bloco_id_fkey"
            columns: ["bloco_id"]
            isOneToOne: false
            referencedRelation: "lei_blocos"
            referencedColumns: ["id"]
          },
        ]
      }
      lei_revisoes: {
        Row: {
          atualizado_em: string
          bloco_id: string
          posicao: number | null
          revisado_em: string | null
          user_id: string
          vezes: number
        }
        Insert: {
          atualizado_em?: string
          bloco_id: string
          posicao?: number | null
          revisado_em?: string | null
          user_id?: string
          vezes?: number
        }
        Update: {
          atualizado_em?: string
          bloco_id?: string
          posicao?: number | null
          revisado_em?: string | null
          user_id?: string
          vezes?: number
        }
        Relationships: [
          {
            foreignKeyName: "lei_revisoes_bloco_id_fkey"
            columns: ["bloco_id"]
            isOneToOne: false
            referencedRelation: "lei_blocos"
            referencedColumns: ["id"]
          },
        ]
      }
      materia_aliases: {
        Row: {
          alias_normalizado: string
          created_at: string
          id: string
          materia_id: string
          user_id: string
        }
        Insert: {
          alias_normalizado: string
          created_at?: string
          id?: string
          materia_id: string
          user_id?: string
        }
        Update: {
          alias_normalizado?: string
          created_at?: string
          id?: string
          materia_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "materia_aliases_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      materias: {
        Row: {
          created_at: string
          estudo: string
          estudo_em: string | null
          icone: string
          id: string
          mostrar_questoes_geral: boolean
          mostrar_resumos_geral: boolean
          nome: string
          slug: string
          tipo: string
          user_id: string
        }
        Insert: {
          created_at?: string
          estudo?: string
          estudo_em?: string | null
          icone?: string
          id?: string
          mostrar_questoes_geral?: boolean
          mostrar_resumos_geral?: boolean
          nome: string
          slug: string
          tipo?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          estudo?: string
          estudo_em?: string | null
          icone?: string
          id?: string
          mostrar_questoes_geral?: boolean
          mostrar_resumos_geral?: boolean
          nome?: string
          slug?: string
          tipo?: string
          user_id?: string
        }
        Relationships: []
      }
      metas_periodo: {
        Row: {
          created_at: string
          data_fim: string
          data_inicio: string
          descricao: string | null
          horas_dia: number
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data_fim: string
          data_inicio: string
          descricao?: string | null
          horas_dia: number
          id?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data_fim?: string
          data_inicio?: string
          descricao?: string | null
          horas_dia?: number
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      notas: {
        Row: {
          atualizado_em: string
          conteudo: string
          created_at: string
          fixada: boolean
          id: string
          titulo: string | null
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          conteudo?: string
          created_at?: string
          fixada?: boolean
          id?: string
          titulo?: string | null
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          conteudo?: string
          created_at?: string
          fixada?: boolean
          id?: string
          titulo?: string | null
          user_id?: string
        }
        Relationships: []
      }
      plano_horas: {
        Row: {
          atividade: string
          created_at: string
          data: string
          feita: boolean
          hora: number
          id: string
          materia_id: string | null
          ciclo_item: string | null
          ciclo_volta: number | null
          minutos: number
          nota: string
          user_id: string
        }
        Insert: {
          atividade?: string
          created_at?: string
          data: string
          feita?: boolean
          hora: number
          id?: string
          materia_id?: string | null
          ciclo_item?: string | null
          ciclo_volta?: number | null
          minutos?: number
          nota?: string
          user_id?: string
        }
        Update: {
          atividade?: string
          created_at?: string
          data?: string
          feita?: boolean
          hora?: number
          id?: string
          materia_id?: string | null
          ciclo_item?: string | null
          ciclo_volta?: number | null
          minutos?: number
          nota?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plano_horas_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_blocos: {
        Row: {
          created_at: string
          dias: number[]
          fim: number
          id: string
          inicio: number
          tipo: string
          titulo: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dias?: number[]
          fim: number
          id?: string
          inicio: number
          tipo?: string
          titulo?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          dias?: number[]
          fim?: number
          id?: string
          inicio?: number
          tipo?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      questao_logs: {
        Row: {
          acertos: number
          created_at: string
          data: string
          id: string
          materia_id: string | null
          materia_texto: string | null
          origem: string
          topico_id: string | null
          total: number
          user_id: string
        }
        Insert: {
          acertos: number
          created_at?: string
          data: string
          id?: string
          materia_id?: string | null
          materia_texto?: string | null
          origem?: string
          topico_id?: string | null
          total: number
          user_id?: string
        }
        Update: {
          acertos?: number
          created_at?: string
          data?: string
          id?: string
          materia_id?: string | null
          materia_texto?: string | null
          origem?: string
          topico_id?: string | null
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "questao_logs_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questao_logs_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      questoes_anki: {
        Row: {
          em: string
          origem: string
          questao_id: string
          status: string
          user_id: string
        }
        Insert: {
          em?: string
          origem?: string
          questao_id: string
          status: string
          user_id?: string
        }
        Update: {
          em?: string
          origem?: string
          questao_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "questoes_anki_questao_id_fkey"
            columns: ["questao_id"]
            isOneToOne: true
            referencedRelation: "topico_questoes"
            referencedColumns: ["id"]
          },
        ]
      }
      questoes_importadas: {
        Row: {
          alternativas: Json
          ano: number | null
          assunto: string | null
          banca: string | null
          cargo: string | null
          comentario: string
          contexto: string | null
          created_at: string
          dificuldade: string | null
          disciplina: string | null
          enunciado: string
          fonte_id: string | null
          fonte_url: string | null
          gabarito_bool: boolean | null
          gabarito_letra: string | null
          id: string
          nivel: string | null
          observacao: string
          orgao: string | null
          prova: string | null
          status: string
          tags: Json
          texto_associado: string | null
          tipo: string
          topico_id: string | null
          user_id: string
        }
        Insert: {
          alternativas?: Json
          ano?: number | null
          assunto?: string | null
          banca?: string | null
          cargo?: string | null
          comentario?: string
          contexto?: string | null
          created_at?: string
          dificuldade?: string | null
          disciplina?: string | null
          enunciado: string
          fonte_id?: string | null
          fonte_url?: string | null
          gabarito_bool?: boolean | null
          gabarito_letra?: string | null
          id?: string
          nivel?: string | null
          observacao?: string
          orgao?: string | null
          prova?: string | null
          status?: string
          tags?: Json
          texto_associado?: string | null
          tipo?: string
          topico_id?: string | null
          user_id?: string
        }
        Update: {
          alternativas?: Json
          ano?: number | null
          assunto?: string | null
          banca?: string | null
          cargo?: string | null
          comentario?: string
          contexto?: string | null
          created_at?: string
          dificuldade?: string | null
          disciplina?: string | null
          enunciado?: string
          fonte_id?: string | null
          fonte_url?: string | null
          gabarito_bool?: boolean | null
          gabarito_letra?: string | null
          id?: string
          nivel?: string | null
          observacao?: string
          orgao?: string | null
          prova?: string | null
          status?: string
          tags?: Json
          texto_associado?: string | null
          tipo?: string
          topico_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "questoes_importadas_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      questoes_relogio: {
        Row: {
          atualizado_em: string
          base_ms: number
          inicio_ms: number | null
          pausa_auto: boolean
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          base_ms?: number
          inicio_ms?: number | null
          pausa_auto?: boolean
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          base_ms?: number
          inicio_ms?: number | null
          pausa_auto?: boolean
          user_id?: string
        }
        Relationships: []
      }
      redacao_motivadores: {
        Row: {
          created_at: string
          tema_id: string
          textos: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          tema_id: string
          textos: Json
          user_id?: string
        }
        Update: {
          created_at?: string
          tema_id?: string
          textos?: Json
          user_id?: string
        }
        Relationships: []
      }
      redacao_paragrafos: {
        Row: {
          aspecto: number | null
          conceito: number | null
          correcao: Json | null
          created_at: string
          erros: number
          fotos: string[]
          id: string
          linhas: number
          nota: number | null
          nota_conteudo: number | null
          segundos: number | null
          tema_id: string
          texto: string
          tipo: string
          user_id: string
        }
        Insert: {
          aspecto?: number | null
          conceito?: number | null
          correcao?: Json | null
          created_at?: string
          erros?: number
          fotos?: string[]
          id?: string
          linhas?: number
          nota?: number | null
          nota_conteudo?: number | null
          segundos?: number | null
          tema_id: string
          texto: string
          tipo: string
          user_id?: string
        }
        Update: {
          aspecto?: number | null
          conceito?: number | null
          correcao?: Json | null
          created_at?: string
          erros?: number
          fotos?: string[]
          id?: string
          linhas?: number
          nota?: number | null
          nota_conteudo?: number | null
          segundos?: number | null
          tema_id?: string
          texto?: string
          tipo?: string
          user_id?: string
        }
        Relationships: []
      }
      redacao_rascunhos: {
        Row: {
          atualizado_em: string
          id: string
          partes: string[] | null
          segundos: number
          tema_id: string
          texto: string
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          id?: string
          partes?: string[] | null
          segundos?: number
          tema_id: string
          texto?: string
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          id?: string
          partes?: string[] | null
          segundos?: number
          tema_id?: string
          texto?: string
          user_id?: string
        }
        Relationships: []
      }
      redacao_semanas: {
        Row: {
          created_at: string
          feitos: string[]
          id: string
          semana: string
          tema_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          feitos?: string[]
          id?: string
          semana: string
          tema_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          feitos?: string[]
          id?: string
          semana?: string
          tema_id?: string
          user_id?: string
        }
        Relationships: []
      }
      revisao_semanal_itens: {
        Row: {
          card_anki: boolean
          created_at: string
          complemento: string | null
          explicacao: string
          gabarito: boolean
          id: string
          imagem_url: string | null
          materia_id: string
          motivo: string
          ordem: number
          origem: string | null
          premissa: string
          respondida_em: string | null
          resposta: boolean | null
          semana: string
          tema: string | null
          user_id: string
        }
        Insert: {
          card_anki?: boolean
          created_at?: string
          complemento?: string | null
          explicacao: string
          gabarito: boolean
          id?: string
          imagem_url?: string | null
          materia_id: string
          motivo?: string
          ordem?: number
          origem?: string | null
          premissa: string
          respondida_em?: string | null
          resposta?: boolean | null
          semana: string
          tema?: string | null
          user_id?: string
        }
        Update: {
          card_anki?: boolean
          created_at?: string
          complemento?: string | null
          explicacao?: string
          gabarito?: boolean
          id?: string
          imagem_url?: string | null
          materia_id?: string
          motivo?: string
          ordem?: number
          origem?: string | null
          premissa?: string
          respondida_em?: string | null
          resposta?: boolean | null
          semana?: string
          tema?: string | null
          user_id?: string
        }
        Relationships: []
      }
      redacoes: {
        Row: {
          concurso_id: string
          correcao: string
          created_at: string
          data: string
          erros: number | null
          fotos: string[]
          id: string
          linhas: number | null
          materia_id: string | null
          nota: number | null
          nota_conteudo: number | null
          nota_max: number | null
          numero: number
          observacoes: string
          tema: string
          user_id: string
        }
        Insert: {
          concurso_id: string
          correcao?: string
          created_at?: string
          data?: string
          erros?: number | null
          fotos?: string[]
          id?: string
          linhas?: number | null
          materia_id?: string | null
          nota?: number | null
          nota_conteudo?: number | null
          nota_max?: number | null
          numero?: number
          observacoes?: string
          tema?: string
          user_id?: string
        }
        Update: {
          concurso_id?: string
          correcao?: string
          created_at?: string
          data?: string
          erros?: number | null
          fotos?: string[]
          id?: string
          linhas?: number | null
          materia_id?: string | null
          nota?: number | null
          nota_conteudo?: number | null
          nota_max?: number | null
          numero?: number
          observacoes?: string
          tema?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "redacoes_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redacoes_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
      sessoes_estudo: {
        Row: {
          bloco_id: string | null
          concurso_id: string | null
          created_at: string
          data: string
          id: string
          materia_id: string | null
          minutos: number
          origem: string
          plano_id: string | null
          topico_id: string | null
          user_id: string
        }
        Insert: {
          bloco_id?: string | null
          concurso_id?: string | null
          created_at?: string
          data: string
          id?: string
          materia_id?: string | null
          minutos: number
          origem?: string
          plano_id?: string | null
          topico_id?: string | null
          user_id?: string
        }
        Update: {
          bloco_id?: string | null
          concurso_id?: string | null
          created_at?: string
          data?: string
          id?: string
          materia_id?: string | null
          minutos?: number
          origem?: string
          plano_id?: string | null
          topico_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessoes_estudo_bloco_id_fkey"
            columns: ["bloco_id"]
            isOneToOne: false
            referencedRelation: "blocos_dia"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessoes_estudo_concurso_id_fkey"
            columns: ["concurso_id"]
            isOneToOne: false
            referencedRelation: "concursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessoes_estudo_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessoes_estudo_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      topico_links: {
        Row: {
          arquivo_path: string | null
          created_at: string
          id: string
          tipo: string
          titulo: string
          topico_id: string
          url: string
          user_id: string
        }
        Insert: {
          arquivo_path?: string | null
          created_at?: string
          id?: string
          tipo?: string
          titulo: string
          topico_id: string
          url: string
          user_id?: string
        }
        Update: {
          arquivo_path?: string | null
          created_at?: string
          id?: string
          tipo?: string
          titulo?: string
          topico_id?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topico_links_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      topico_metas: {
        Row: {
          alvo: number | null
          chave: string
          concluida: boolean
          concluida_at: string | null
          created_at: string
          dias: number | null
          id: string
          janela: number | null
          ordem: number
          tipo: string
          titulo: string
          topico_id: string
          user_id: string
        }
        Insert: {
          alvo?: number | null
          chave: string
          concluida?: boolean
          concluida_at?: string | null
          created_at?: string
          dias?: number | null
          id?: string
          janela?: number | null
          ordem?: number
          tipo?: string
          titulo: string
          topico_id: string
          user_id?: string
        }
        Update: {
          alvo?: number | null
          chave?: string
          concluida?: boolean
          concluida_at?: string | null
          created_at?: string
          dias?: number | null
          id?: string
          janela?: number | null
          ordem?: number
          tipo?: string
          titulo?: string
          topico_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topico_metas_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      topico_questoes: {
        Row: {
          alternativas: Json
          anotacao: string | null
          anotacao_imagem: string | null
          bateria_id: string | null
          bateria_numero: number | null
          card_anki: boolean
          categoria: string
          comentario: string
          contexto: string | null
          created_at: string
          dificuldade: string | null
          enunciado: string
          fonte: string | null
          fora_edital: boolean
          gabarito: boolean | null
          gabarito_letra: string | null
          grifos: Json | null
          id: string
          imprimir_em: string | null
          marca_prova: string | null
          impressao_numero: number | null
          ordem: number
          questao_base: string | null
          refazer: boolean
          reformulada_de: string | null
          respondida_em: string | null
          resposta: boolean | null
          resposta_letra: string | null
          status: string
          texto_associado: string | null
          texto_associado_hash: string | null
          tipo: string
          topico_id: string
          user_id: string
        }
        Insert: {
          alternativas?: Json
          anotacao?: string | null
          anotacao_imagem?: string | null
          bateria_id?: string | null
          bateria_numero?: number | null
          card_anki?: boolean
          categoria?: string
          comentario?: string
          contexto?: string | null
          created_at?: string
          dificuldade?: string | null
          enunciado: string
          fonte?: string | null
          fora_edital?: boolean
          gabarito?: boolean | null
          gabarito_letra?: string | null
          grifos?: Json | null
          id?: string
          imprimir_em?: string | null
          marca_prova?: string | null
          impressao_numero?: number | null
          ordem?: number
          questao_base?: string | null
          refazer?: boolean
          reformulada_de?: string | null
          respondida_em?: string | null
          resposta?: boolean | null
          resposta_letra?: string | null
          status?: string
          texto_associado?: string | null
          texto_associado_hash?: never
          tipo?: string
          topico_id: string
          user_id?: string
        }
        Update: {
          alternativas?: Json
          anotacao?: string | null
          anotacao_imagem?: string | null
          bateria_id?: string | null
          bateria_numero?: number | null
          card_anki?: boolean
          categoria?: string
          comentario?: string
          contexto?: string | null
          created_at?: string
          dificuldade?: string | null
          enunciado?: string
          fonte?: string | null
          fora_edital?: boolean
          gabarito?: boolean | null
          gabarito_letra?: string | null
          grifos?: Json | null
          id?: string
          imprimir_em?: string | null
          marca_prova?: string | null
          impressao_numero?: number | null
          ordem?: number
          questao_base?: string | null
          refazer?: boolean
          reformulada_de?: string | null
          respondida_em?: string | null
          resposta?: boolean | null
          resposta_letra?: string | null
          status?: string
          texto_associado?: string | null
          texto_associado_hash?: never
          tipo?: string
          topico_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topico_questoes_bateria_id_fkey"
            columns: ["bateria_id"]
            isOneToOne: false
            referencedRelation: "baterias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topico_questoes_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      topico_textos: {
        Row: {
          atualizado_em: string
          conteudo: string
          created_at: string
          id: string
          leituras: number
          marcador: string | null
          materia_id: string | null
          ordem: number
          titulo: string
          topico_id: string | null
          user_id: string
        }
        Insert: {
          atualizado_em?: string
          conteudo?: string
          created_at?: string
          id?: string
          leituras?: number
          marcador?: string | null
          materia_id?: string | null
          ordem?: number
          titulo?: string
          topico_id?: string | null
          user_id?: string
        }
        Update: {
          atualizado_em?: string
          conteudo?: string
          created_at?: string
          id?: string
          leituras?: number
          marcador?: string | null
          materia_id?: string | null
          ordem?: number
          titulo?: string
          topico_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topico_textos_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topico_textos_topico_id_fkey"
            columns: ["topico_id"]
            isOneToOne: false
            referencedRelation: "topicos"
            referencedColumns: ["id"]
          },
        ]
      }
      topicos: {
        Row: {
          created_at: string
          id: string
          materia_id: string
          nucleo_comum: boolean
          ordem: number
          horas_alvo: number
          horas_estudadas: number
          observacao: string
          separador_apos: boolean
          status: string
          tags: string[]
          titulo: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          materia_id: string
          nucleo_comum?: boolean
          ordem?: number
          horas_alvo?: number
          horas_estudadas?: number
          observacao?: string
          separador_apos?: boolean
          status?: string
          tags?: string[]
          titulo: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          materia_id?: string
          nucleo_comum?: boolean
          ordem?: number
          horas_alvo?: number
          horas_estudadas?: number
          observacao?: string
          separador_apos?: boolean
          status?: string
          tags?: string[]
          titulo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topicos_materia_id_fkey"
            columns: ["materia_id"]
            isOneToOne: false
            referencedRelation: "materias"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      fingerbot_agendar_avulso: {
        Args: { p_minutos: number; p_rotulo?: string }
        Returns: string
      }
      fingerbot_apertar_agora: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      fingerbot_cancelar_avulso: {
        Args: { p_id: string }
        Returns: undefined
      }
      fingerbot_celular_agenda: {
        Args: { p_token: string }
        Returns: Json
      }
      fingerbot_celular_registrar: {
        Args: {
          p_token: string
          p_ok: boolean
          p_bateria?: number
          p_horario?: string
          p_detalhe?: string
          p_quando?: string
          p_avulso?: string
        }
        Returns: undefined
      }
      fingerbot_ultimos_disparos: {
        Args: { p_limite?: number }
        Returns: {
          id: number
          origem: string
          horario_id: string | null
          criado_em: string
          status_code: number | null
          erro: string | null
          resultado: string | null
          bateria: number | null
          detalhe: string | null
          avulso_rotulo: string | null
        }[]
      }
      relogio_questoes: {
        Args: { acao?: string }
        Returns: Json
      }
      resumo_anki_faltam: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      registrar_clique_questao: {
        Args: {
          p_data: string
          p_materia: string | null
          p_topico: string | null
          p_acerto: boolean
        }
        Returns: {
          acertos: number
          created_at: string
          data: string
          id: string
          materia_id: string | null
          materia_texto: string | null
          origem: string
          topico_id: string | null
          total: number
          user_id: string
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

// Atalhos de linha usados pelo app
export type Concurso = Tables<"concursos">
export type Materia = Tables<"materias">
export type Topico = Tables<"topicos">
export type ConcursoMateria = Tables<"concurso_materias">
export type CicloItem = Tables<"ciclo_itens">
export type TopicoLink = Tables<"topico_links">
export type TopicoTexto = Tables<"topico_textos">
export type TopicoQuestao = Tables<"topico_questoes">
export type TopicoMeta = Tables<"topico_metas">
export type MetaPeriodo = Tables<"metas_periodo">
export type BlocoDia = Tables<"blocos_dia">
export type DiaConcluido = Tables<"dias_concluidos">
export type SessaoEstudo = Tables<"sessoes_estudo">
export type QuestaoLog = Tables<"questao_logs">
export type MateriaAlias = Tables<"materia_aliases">
export type Evento = Tables<"eventos">
export type Nota = Tables<"notas">
export type Ferramenta = Tables<"ferramentas">
export type Audio = Tables<"audios">
export type AudioGrupo = Tables<"audio_grupos">
export type Aula = Tables<"aulas">
export type Caderno = Tables<"cadernos">
/** Capítulo de um caderno (`cadernos.capitulos`): `pagina` = onde começa; `n` nulo = simulado, apêndice, extras. */
export interface CapituloCaderno {
  n: number | null
  titulo: string
  pagina: number
}
/** Trecho grifado no caderno do site: início e fim = (bloco data-b, posição no texto do bloco). */
export type CadernoGrifo = Tables<"caderno_grifos">
/** Letra marcada numa questão do caderno do site (questao = "q6") e as alternativas riscadas. */
export type CadernoResposta = Tables<"caderno_respostas">
/** Trecho grifado num texto de lei (seção Lei seca): mesmo formato do grifo de caderno. */
export type LeiGrifo = Tables<"lei_grifos">
/** Leitura de um bloco de lei: artigos lidos nesta volta, voltas completas e onde parou. */
export type LeiLeitura = Tables<"lei_leituras">
export type FingerbotHorario = Tables<"fingerbot_horarios">
export type FingerbotAvulso = Tables<"fingerbot_avulsos">
export type Bateria = Tables<"baterias">
export type Redacao = Tables<"redacoes">
export type QuestaoImportada = Tables<"questoes_importadas">
export type PlanoHora = Tables<"plano_horas">
export type RotinaBloco = Tables<"rotina_blocos">
export type QuestaoAnki = Tables<"questoes_anki">
export type RedacaoParagrafo = Tables<"redacao_paragrafos">
export type RedacaoSemana = Tables<"redacao_semanas">
export type RedacaoRascunho = Tables<"redacao_rascunhos">
export type RevisaoSemanalItem = Tables<"revisao_semanal_itens">
/** Por que a premissa entrou na revisão: errou a questão, ficou em dúvida ou reforço pedido. */
export type RevisaoMotivo = "erro" | "duvida" | "reforco"

export type TopicoStatus = "nao_estudado" | "estudando" | "revisar" | "concluido"
export type QuestaoStatus = "ativa" | "arquivada"
export type QuestaoDificuldade = "facil" | "medio_facil" | "medio_dificil" | "dificil"
export type QuestaoCategoria = "doutrina_jurisprudencia" | "baseada_questoes" | "ia" | "real"
export type TopicoMetaTipo = "manual" | "volume" | "acerto" | "frio"
export type MateriaTipo = "normal" | "redacao"
/** Onde a questão do resumo está em relação ao Anki (`questoes_anki.status`). Sem linha = falta. */
export type QuestaoAnkiStatus = "no_anki" | "ignorada"
/** Quem marcou: a skill de importação, a busca do Q##### no Anki ou você no site. */
export type QuestaoAnkiOrigem = "importacao" | "anki" | "site"

// Banco de questões importadas (curadoria das questões reais coladas do QConcursos)
export type QuestaoImportadaStatus = "nova" | "aprovada" | "descartada" | "usada"
export type QuestaoTipo = "multipla" | "ce"
export type NivelEscolaridade = "fundamental" | "medio" | "superior"
/** Alternativa de múltipla escolha guardada em `questoes_importadas.alternativas` (jsonb). */
export interface AlternativaQC {
  letra: string
  texto: string
  /** Por que esta alternativa está certa ou errada (aparece depois de responder). */
  explicacao?: string
}
