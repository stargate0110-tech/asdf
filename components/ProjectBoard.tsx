"use client";

import Link from "next/link";
import { FormEvent, MouseEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { Project } from "@/lib/types";

type ProjectBoardProps = {
  initialProjects: Project[];
  initialUserId: string | null;
  initialUserEmail: string | null;
  isConfigured: boolean;
};

type ProjectForm = {
  title: string;
  description: string;
  service_url: string;
};

const emptyForm: ProjectForm = {
  title: "",
  description: "",
  service_url: ""
};

export default function ProjectBoard({
  initialProjects,
  initialUserId,
  initialUserEmail,
  isConfigured
}: ProjectBoardProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [userId, setUserId] = useState(initialUserId);
  const [userEmail, setUserEmail] = useState(initialUserEmail);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isConfigured) {
      return;
    }

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setUserEmail(data.user?.email ?? null);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setUserEmail(session?.user.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, [isConfigured]);

  async function refreshProjects() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProjects(data ?? []);
  }

  function normalizeUrl(rawUrl: string) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return "";
    }
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!userId) {
      setMessage("로그인한 학생만 과제를 업로드할 수 있습니다.");
      return;
    }

    const title = form.title.trim();
    const description = form.description.trim();
    const serviceUrl = normalizeUrl(form.service_url);

    if (!title || !description || !serviceUrl) {
      setMessage("제목, 설명, 링크를 모두 입력해 주세요.");
      return;
    }

    setIsSaving(true);
    const supabase = createClient();

    const payload = {
      title,
      description,
      service_url: serviceUrl,
      owner_email: userEmail
    };

    const result = editingId
      ? await supabase.from("projects").update(payload).eq("id", editingId)
      : await supabase.from("projects").insert({
          ...payload,
          owner_id: userId
        });

    setIsSaving(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    setMessage(editingId ? "과제를 수정했습니다." : "과제를 업로드했습니다.");
    await refreshProjects();
  }

  function handleEdit(project: Project) {
    setEditingId(project.id);
    setForm({
      title: project.title,
      description: project.description,
      service_url: project.service_url
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(project: Project) {
    const agreed = window.confirm(`"${project.title}" 과제를 삭제할까요?`);
    if (!agreed) {
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.from("projects").delete().eq("id", project.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("과제를 삭제했습니다.");
    await refreshProjects();
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserId(null);
    setUserEmail(null);
    setEditingId(null);
    setForm(emptyForm);
  }

  function openProject(project: Project, event: MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("button")) {
      return;
    }
    window.open(project.service_url, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/">
          <span>스마트온실</span>
          <strong>농업 서비스 과제 공유</strong>
        </Link>
        <nav className="nav-actions" aria-label="사용자 메뉴">
          {userId ? (
            <>
              <span className="user-email">{userEmail}</span>
              <button className="ghost-button" type="button" onClick={handleSignOut}>
                로그아웃
              </button>
            </>
          ) : (
            <Link className="primary-link" href="/login">
              학생 로그인
            </Link>
          )}
        </nav>
      </header>

      <section className="intro-band">
        <div className="intro-copy">
          <p className="eyebrow">Smart Greenhouse Studio</p>
          <h1>농업 서비스 과제를 한눈에 공유하고 열람하세요.</h1>
          <p>
            학생이 만든 스마트온실 모델링 이론, 개발 결과물, 실험 서비스 링크를
            카드로 모아 보여주는 수업용 공유 플랫폼입니다.
          </p>
        </div>
        <div className="intro-stats" aria-label="플랫폼 현황">
          <div>
            <strong>{projects.length}</strong>
            <span>등록 과제</span>
          </div>
          <div>
            <strong>{userId ? "ON" : "VIEW"}</strong>
            <span>{userId ? "관리 가능" : "공개 열람"}</span>
          </div>
        </div>
      </section>

      {!isConfigured ? (
        <section className="notice-band">
          <strong>Supabase 설정이 필요합니다.</strong>
          <span>
            `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`과
            `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 추가하면 데이터가 연결됩니다.
          </span>
        </section>
      ) : null}

      {userId ? (
        <section className="editor-band" aria-labelledby="upload-title">
          <form className="project-form" onSubmit={handleSubmit}>
            <div className="form-heading">
              <p className="eyebrow">Submit</p>
              <h2 id="upload-title">
                {editingId ? "내 과제 수정" : "새 과제 업로드"}
              </h2>
            </div>
            <div className="field-grid">
              <label>
                제목
                <input
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, title: event.target.value }))
                  }
                  placeholder="예: 자동 관수 예측 서비스"
                />
              </label>
              <label>
                서비스 링크
                <input
                  value={form.service_url}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      service_url: event.target.value
                    }))
                  }
                  placeholder="https://..."
                />
              </label>
            </div>
            <label>
              설명
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value
                  }))
                }
                placeholder="서비스 목적, 사용한 모델, 주요 기능을 간단히 적어 주세요."
                rows={4}
              />
            </label>
            <div className="form-actions">
              <button className="primary-button" type="submit" disabled={isSaving}>
                {isSaving ? "저장 중" : editingId ? "수정 저장" : "업로드"}
              </button>
              {editingId ? (
                <button
                  className="ghost-button"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  취소
                </button>
              ) : null}
            </div>
          </form>
        </section>
      ) : null}

      {message ? <p className="toast-message">{message}</p> : null}

      <section className="projects-section" aria-labelledby="projects-title">
        <div className="section-heading">
          <p className="eyebrow">Gallery</p>
          <h2 id="projects-title">전체 과제</h2>
        </div>
        {projects.length ? (
          <div className="project-grid">
            {projects.map((project) => {
              const isMine = userId === project.owner_id;
              return (
                <article
                  className="project-card"
                  key={project.id}
                  tabIndex={0}
                  onClick={(event) => openProject(project, event)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      window.open(project.service_url, "_blank", "noopener,noreferrer");
                    }
                  }}
                >
                  <div className="card-body">
                    <span className="card-kicker">
                      {new Date(project.created_at).toLocaleDateString("ko-KR")}
                    </span>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                  </div>
                  <div className="card-footer">
                    <span>{project.owner_email ?? "학생"}</span>
                    {isMine ? (
                      <div className="card-actions">
                        <button type="button" onClick={() => handleEdit(project)}>
                          수정
                        </button>
                        <button type="button" onClick={() => handleDelete(project)}>
                          삭제
                        </button>
                      </div>
                    ) : (
                      <span className="visit-label">서비스 보기</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <strong>아직 등록된 과제가 없습니다.</strong>
            <span>학생 로그인을 한 뒤 첫 과제 카드를 업로드해 보세요.</span>
          </div>
        )}
      </section>
    </main>
  );
}
