const apiUser = {
  login: 'octocat',
  name: 'The Octocat',
  bio: 'Mascote e desenvolvedor.',
  avatar_url: 'https://avatars.githubusercontent.com/u/583231?v=4',
  location: 'San Francisco',
  followers: 100,
  following: 20,
  public_repos: 2,
  html_url: 'https://github.com/octocat',
}

const apiRepositories = [
  {
    id: 1,
    name: 'alpha',
    full_name: 'octocat/alpha',
    description: 'Primeiro projeto',
    stargazers_count: 2,
    forks_count: 1,
    watchers_count: 2,
    open_issues_count: 0,
    language: 'TypeScript',
    topics: ['react'],
    html_url: 'https://github.com/octocat/alpha',
    homepage: null,
    created_at: '2020-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    default_branch: 'main',
    archived: false,
  },
  {
    id: 2,
    name: 'beta',
    full_name: 'octocat/beta',
    description: 'Segundo projeto',
    stargazers_count: 20,
    forks_count: 3,
    watchers_count: 20,
    open_issues_count: 2,
    language: 'JavaScript',
    topics: [],
    html_url: 'https://github.com/octocat/beta',
    homepage: 'https://example.com',
    created_at: '2021-01-01T00:00:00Z',
    updated_at: '2025-02-01T00:00:00Z',
    default_branch: 'main',
    archived: false,
  },
]

function interceptProfile() {
  cy.intercept('GET', 'https://api.github.com/users/octocat', apiUser).as('user')
  cy.intercept('GET', 'https://api.github.com/users/octocat/repos?*', apiRepositories).as('repositories')
}

describe('fluxo principal', () => {
  it('registra a página inicial para a documentação', () => {
    cy.visit('/')
    cy.document().then((document) => {
      expect(document.documentElement.scrollWidth).to.equal(document.documentElement.clientWidth)
    })
    cy.screenshot('pagina-inicial', { capture: 'viewport', overwrite: true })
  })

  it('busca, filtra, ordena e abre detalhes', () => {
    interceptProfile()
    cy.intercept('GET', 'https://api.github.com/repos/octocat/beta', apiRepositories[1]).as('details')
    cy.visit('/')
    cy.get('#username').type('octocat{enter}')
    cy.wait(['@user', '@repositories'])
    cy.contains('h1', 'The Octocat').should('be.visible')
    cy.contains('dd', '22').should('be.visible')

    cy.get('#repository-name').type('beta')
    cy.location('search').should('contain', 'q=beta')
    cy.contains('a', 'alpha').should('not.exist')
    cy.contains('a', 'beta').click()
    cy.wait('@details')
    cy.contains('h1', 'beta').should('be.visible')
    cy.reload()
    cy.wait('@details')
    cy.contains('Segundo projeto').should('be.visible')
  })

  it('exibe usuário inexistente', () => {
    cy.intercept('GET', 'https://api.github.com/users/missing', { statusCode: 404, body: {} })
    cy.intercept('GET', 'https://api.github.com/users/missing/repos?*', { statusCode: 404, body: {} })
    cy.visit('/users/missing')
    cy.contains('Não encontramos').should('be.visible')
  })

  it('exibe falha de rede', () => {
    cy.intercept('GET', 'https://api.github.com/users/network-fail', { forceNetworkError: true })
    cy.intercept('GET', 'https://api.github.com/users/network-fail/repos?*', { forceNetworkError: true })
    cy.visit('/users/network-fail')
    cy.contains('Sem conexão').should('be.visible')
  })

  it('funciona em viewport mobile', () => {
    cy.viewport('iphone-x')
    interceptProfile()
    cy.visit('/users/octocat')
    cy.contains('h1', 'The Octocat').should('be.visible')
    cy.get('#repository-name').should('be.visible')
    cy.document().then((document) => {
      expect(document.documentElement.scrollWidth).to.equal(document.documentElement.clientWidth)
    })
  })
})
